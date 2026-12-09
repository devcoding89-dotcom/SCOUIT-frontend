import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { NextResponse, type NextRequest } from "next/server";

const EDGE_HEADER_PREFIX = "x-stoics-edge-";
const EDGE_AUTH_PATHS = new Set([
  "/api/auth/challenge",
  "/api/auth/login",
  "/api/public/enquiries",
]);
const LOCAL_CLIENT_IP = "127.0.0.1";

function isLoopbackHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "localhost") return true;

  const family = isIP(host);
  if (family === 4) return Number(host.split(".")[0]) === 127;
  if (family === 6) {
    return new URL(`http://[${host}]/`).hostname === "[::1]";
  }
  return false;
}

function canonicalizeIp(value: string): string | null {
  const family = isIP(value);
  if (family === 0) return null;
  if (family === 4) return value;
  return new URL(`http://[${value}]/`).hostname.slice(1, -1);
}

function edgeClientIp(request: NextRequest): string | null {
  if (
    process.env.NODE_ENV !== "production" &&
    isLoopbackHost(request.nextUrl.hostname)
  ) {
    return LOCAL_CLIENT_IP;
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (!forwardedFor || forwardedFor.includes(",")) return null;
  return canonicalizeIp(forwardedFor);
}

function edgeSecret(): Buffer | null {
  const encoded = process.env.AUTH_EDGE_IP_HMAC_SECRET?.trim();
  if (!encoded) return null;

  const secret = Buffer.from(encoded, "base64");
  if (
    secret.length < 32 ||
    secret.toString("base64").replace(/=+$/, "") !==
      encoded.replace(/=+$/, "")
  ) {
    return null;
  }
  return secret;
}

export function proxy(request: NextRequest) {
  if (!EDGE_AUTH_PATHS.has(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  const clientIp = edgeClientIp(request);
  const secret = edgeSecret();
  if (!clientIp || !secret) {
    return NextResponse.json(
      { error: "Trusted edge client metadata is unavailable." },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = createHmac("sha256", secret)
    .update(`stoics-edge-ip-v1\n${timestamp}\n${clientIp}`, "utf8")
    .digest("hex");

  const headers = new Headers(request.headers);
  for (const name of [...headers.keys()]) {
    if (name.toLowerCase().startsWith(EDGE_HEADER_PREFIX)) {
      headers.delete(name);
    }
  }
  headers.set("x-stoics-edge-client-ip", clientIp);
  headers.set("x-stoics-edge-timestamp", timestamp);
  headers.set("x-stoics-edge-signature", signature);

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/api/auth/challenge", "/api/auth/login", "/api/public/enquiries"],
};
