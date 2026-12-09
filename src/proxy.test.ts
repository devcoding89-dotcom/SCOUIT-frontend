import { createHmac } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { config, proxy } from "./proxy";
import { getTrustedRequestContext } from "./lib/server/auth-bff";

const origin = "https://stoics.example";
const edgeSecret = Buffer.alloc(32, 7);

function makeRequest(
  path = "/api/auth/challenge",
  host = "stoics.example",
  headers: Record<string, string> = {},
) {
  return new NextRequest(`https://${host}${path}`, {
    method: "POST",
    headers: { origin, ...headers },
  });
}

function getForwardedHeaders(response: Response): Headers {
  const forwarded = new Headers();
  for (const name of [
    "x-stoics-edge-client-ip",
    "x-stoics-edge-timestamp",
    "x-stoics-edge-signature",
  ]) {
    const value = response.headers.get(`x-middleware-request-${name}`);
    if (value) forwarded.set(name, value);
  }
  return forwarded;
}

describe("Next.js trusted edge proxy", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_EDGE_IP_HMAC_SECRET", edgeSecret.toString("base64"));
    vi.stubEnv("AUTH_TRUSTED_ORIGINS", origin);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("generates the exact HMAC payload and metadata accepted by the BFF", () => {
    const response = proxy(
      makeRequest("/api/auth/challenge", "stoics.example", {
        "x-forwarded-for": "203.0.113.42",
      }),
    );
    const headers = getForwardedHeaders(response);
    const timestamp = headers.get("x-stoics-edge-timestamp");
    const clientIp = headers.get("x-stoics-edge-client-ip");
    const expected = createHmac("sha256", edgeSecret)
      .update(`stoics-edge-ip-v1\n${timestamp}\n${clientIp}`, "utf8")
      .digest("hex");

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(clientIp).toBe("203.0.113.42");
    expect(timestamp).toMatch(/^\d{10}$/);
    expect(headers.get("x-stoics-edge-signature")).toBe(expected);
    expect(
      getTrustedRequestContext(
        new Request(`${origin}/api/auth/challenge`, {
          headers: { origin, ...Object.fromEntries(headers) },
        }),
        true,
      ),
    ).toEqual({ origin, clientIp: "203.0.113.42" });
  });

  it("replaces all forged edge headers with metadata signed for the Vercel IP", () => {
    const response = proxy(
      makeRequest("/api/auth/login", "stoics.example", {
        "x-forwarded-for": "203.0.113.42",
        "x-stoics-edge-client-ip": "198.51.100.77",
        "x-stoics-edge-timestamp": "1",
        "x-stoics-edge-signature": "f".repeat(64),
        "x-stoics-edge-extra": "forged",
      }),
    );
    const headers = getForwardedHeaders(response);
    const forwardedNames = response.headers
      .get("x-middleware-override-headers")
      ?.split(",")
      .map((name) => name.trim());

    expect(headers.get("x-stoics-edge-client-ip")).toBe("203.0.113.42");
    expect(headers.get("x-stoics-edge-timestamp")).not.toBe("1");
    expect(headers.get("x-stoics-edge-signature")).not.toBe("f".repeat(64));
    expect(forwardedNames).not.toContain("x-stoics-edge-extra");
    expect(
      getTrustedRequestContext(
        new Request(`${origin}/api/auth/login`, {
          headers: { origin, ...Object.fromEntries(headers) },
        }),
        true,
      ).clientIp,
    ).toBe("203.0.113.42");
  });

  it.each([
    ["missing", undefined],
    ["malformed", "not-an-ip"],
    ["comma-separated", "203.0.113.42, 198.51.100.7"],
  ])("rejects %s forwarded IP values in production", (_label, forwardedFor) => {
    const headers: Record<string, string> = {};
    if (forwardedFor) headers["x-forwarded-for"] = forwardedFor;

    const response = proxy(makeRequest("/api/auth/challenge", "stoics.example", headers));
    expect(response.status).toBe(503);
    expect(response.headers.get("x-middleware-next")).toBeNull();
  });

  it("does not use the local fallback in production", () => {
    const response = proxy(makeRequest("/api/auth/login", "localhost:3000"));
    expect(response.status).toBe(503);
  });

  it.each(["localhost:3000", "127.0.0.1:3000", "[::1]:3000"])(
    "uses the fixed loopback fallback for a local development host: %s",
    (host) => {
      vi.stubEnv("NODE_ENV", "development");
      vi.stubEnv("AUTH_TRUSTED_ORIGINS", "http://localhost:3000");
      const response = proxy(
        makeRequest("/api/auth/challenge", host, {
          "x-forwarded-for": "198.51.100.99",
          "x-stoics-edge-client-ip": "198.51.100.99",
          "x-stoics-edge-timestamp": "1",
          "x-stoics-edge-signature": "f".repeat(64),
        }),
      );
      const headers = getForwardedHeaders(response);

      expect(response.headers.get("x-middleware-next")).toBe("1");
      expect(headers.get("x-stoics-edge-client-ip")).toBe("127.0.0.1");
      expect(
        getTrustedRequestContext(
          new Request(`http://${host}/api/auth/challenge`, {
            headers: { origin: "http://localhost:3000", ...Object.fromEntries(headers) },
          }),
          true,
        ).clientIp,
      ).toBe("127.0.0.1");
    },
  );

  it("does not use the local fallback for non-local development hosts", () => {
    vi.stubEnv("NODE_ENV", "development");
    const response = proxy(makeRequest("/api/auth/challenge", "example.test"));
    expect(response.status).toBe(503);
  });

  it("matches only the challenge, login, and public enquiry routes", () => {
    expect(config.matcher).toEqual([
      "/api/auth/challenge",
      "/api/auth/login",
      "/api/public/enquiries",
    ]);

    const response = proxy(makeRequest("/api/auth/session", "stoics.example"));
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("x-middleware-override-headers")).toBeNull();
  });
});
