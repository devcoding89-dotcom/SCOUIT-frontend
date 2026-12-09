import {
  createHash,
  createHmac,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";
import { isIP } from "node:net";

const SESSION_COOKIE = "stoics_session";
const CHALLENGE_COOKIE = "stoics_login_challenge";
const AUTH_PATHS = new Set([
  "/api/v1/auth/login-challenges",
  "/api/v1/auth/login",
  "/api/v1/auth/csrf/bootstrap",
  "/api/v1/auth/session/validate",
  "/api/v1/auth/refresh",
  "/api/v1/auth/logout",
]);
const CENTRE_API_PREFIXES = [
  "/api/v1/enquiries/",
  "/api/v1/centre/",
  "/api/v1/teacher/",
  "/api/v1/student/",
  "/api/v1/parent/",
  "/api/v1/super-admin/",
];

export class AuthBffError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "AuthBffError";
  }
}

export interface AuthRequestContext {
  origin: string;
  clientIp: string;
}

interface BackendResponse<T> {
  status: number;
  data: T;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredConfiguration(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new AuthBffError(503, "Authentication is not configured.");
  }
  return value;
}

function trustedOrigins(): Set<string> {
  const value = requiredConfiguration("AUTH_TRUSTED_ORIGINS");
  const origins = value.split(",").map((origin) => origin.trim());
  if (
    origins.some((origin) => {
      try {
        const parsed = new URL(origin);
        return (
          parsed.origin !== origin ||
          (parsed.protocol !== "https:" &&
            !(parsed.protocol === "http:" && parsed.hostname === "localhost"))
        );
      } catch {
        return true;
      }
    })
  ) {
    throw new AuthBffError(503, "Authentication origin configuration is invalid.");
  }
  return new Set(origins);
}

export function getAuthCookieNames() {
  return { session: SESSION_COOKIE, challenge: CHALLENGE_COOKIE };
}

export function getTrustedReadContext(
  request: Request,
): Omit<AuthRequestContext, "clientIp"> {
  if (request.headers.get("origin")) {
    return getTrustedRequestContext(request);
  }
  if (request.method !== "GET") {
    throw new AuthBffError(403, "Request origin is not trusted.");
  }
  const allowed = trustedOrigins();
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (allowed.has(refOrigin)) {
        return { origin: refOrigin };
      }
    } catch {
      throw new AuthBffError(403, "Request origin is not trusted.");
    }
  }
  const fetchSite = request.headers.get("sec-fetch-site");
  const requestOrigin = new URL(request.url).origin;
  if (fetchSite === "same-origin" && allowed.has(requestOrigin)) {
    return { origin: requestOrigin };
  }
  throw new AuthBffError(403, "Request origin is not trusted.");
}

export function getTrustedRequestContext(
  request: Request,
  requireClientIp: true,
): AuthRequestContext;
export function getTrustedRequestContext(
  request: Request,
  requireClientIp?: false,
): Omit<AuthRequestContext, "clientIp">;
export function getTrustedRequestContext(
  request: Request,
  requireClientIp = false,
): AuthRequestContext | Omit<AuthRequestContext, "clientIp"> {
  const origin = request.headers.get("origin");
  if (!origin || !trustedOrigins().has(origin)) {
    throw new AuthBffError(403, "Request origin is not trusted.");
  }

  if (!requireClientIp) {
    return { origin };
  }

  const clientIp = request.headers.get("x-stoics-edge-client-ip")?.trim();
  const timestamp = request.headers.get("x-stoics-edge-timestamp")?.trim();
  const signature = request.headers
    .get("x-stoics-edge-signature")
    ?.trim()
    .toLowerCase();
  if (
    !clientIp ||
    isIP(clientIp) === 0 ||
    !timestamp ||
    !/^(?:0|[1-9][0-9]{9})$/.test(timestamp) ||
    !signature ||
    !/^[0-9a-f]{64}$/.test(signature)
  ) {
    throw new AuthBffError(503, "Trusted edge client metadata is unavailable.");
  }

  const issuedAt = Number(timestamp);
  const now = Math.floor(Date.now() / 1000);
  if (issuedAt < now - 30 || issuedAt > now + 5) {
    throw new AuthBffError(403, "Trusted edge client metadata is stale.");
  }

  const encodedSecret = requiredConfiguration("AUTH_EDGE_IP_HMAC_SECRET");
  const edgeSecret = Buffer.from(encodedSecret, "base64");
  if (
    edgeSecret.length < 32 ||
    edgeSecret.toString("base64").replace(/=+$/, "") !==
      encodedSecret.replace(/=+$/, "")
  ) {
    throw new AuthBffError(503, "Trusted edge authentication is misconfigured.");
  }

  const canonical = `stoics-edge-ip-v1\n${timestamp}\n${clientIp}`;
  const expected = createHmac("sha256", edgeSecret)
    .update(canonical, "utf8")
    .digest();
  const supplied = Buffer.from(signature, "hex");
  if (
    supplied.length !== expected.length ||
    !timingSafeEqual(supplied, expected)
  ) {
    throw new AuthBffError(403, "Trusted edge client metadata is invalid.");
  }
  return { origin, clientIp };
}

export async function readJsonObject(
  request: Request,
): Promise<Record<string, unknown>> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    throw new AuthBffError(415, "A JSON request body is required.");
  }
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_384) {
    throw new AuthBffError(413, "Request body is too large.");
  }

  const reader = request.body?.getReader();
  if (!reader) {
    throw new AuthBffError(400, "Request body is required.");
  }
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > 16_384) {
        await reader.cancel();
        throw new AuthBffError(413, "Request body is too large.");
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof AuthBffError) throw error;
    throw new AuthBffError(400, "Request body is invalid.");
  }
  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let value: unknown;
  try {
    value = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new AuthBffError(400, "Request body is invalid.");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new AuthBffError(400, "Request body must be an object.");
  }
  return value as Record<string, unknown>;
}

function backendConfiguration() {
  const baseUrl = requiredConfiguration("STOICS_BACKEND_API_URL");
  let parsed: URL;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new AuthBffError(503, "Backend API configuration is invalid.");
  }
  if (
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash ||
    (parsed.protocol !== "https:" &&
      !(parsed.protocol === "http:" && parsed.hostname === "localhost"))
  ) {
    throw new AuthBffError(503, "Backend API configuration is invalid.");
  }

  const keyId = requiredConfiguration("BFF_HMAC_KEY_ID");
  const encodedSecret = requiredConfiguration("BFF_HMAC_SECRET");
  const secret = Buffer.from(encodedSecret, "base64");
  if (
    secret.length < 32 ||
    secret.toString("base64").replace(/=+$/, "") !==
      encodedSecret.replace(/=+$/, "")
  ) {
    throw new AuthBffError(503, "Backend authentication configuration is invalid.");
  }
  return { baseUrl: parsed.origin, keyId, secret };
}

export async function callAuthBackend<T>(
  path: string,
  payload: Record<string, unknown>,
): Promise<BackendResponse<T>> {
  if (!AUTH_PATHS.has(path)) {
    throw new Error("Auth backend path is not allowlisted.");
  }
  return callSignedBackend<T>("POST", path, payload);
}

export async function callSignedBackend<T>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  payload?: Record<string, unknown>,
  sessionHeaders?: { sessionSecret: string; csrfToken: string },
): Promise<BackendResponse<T>> {
  const isAllowedPath =
    AUTH_PATHS.has(path) ||
    CENTRE_API_PREFIXES.some((prefix) => path.startsWith(prefix));
  if (!isAllowedPath) {
    throw new Error("Backend path is not allowlisted.");
  }
  const { baseUrl, keyId, secret } = backendConfiguration();
  const body =
    method === "GET" || payload === undefined ? "" : JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const requestId = randomUUID();
  const bodyHash = createHash("sha256").update(body).digest("hex");
  const canonical = [
    keyId,
    method,
    path,
    bodyHash,
    timestamp,
    requestId,
  ].join("\n");
  const signature = createHmac("sha256", secret)
    .update(canonical)
    .digest("hex");

  const headers: Record<string, string> = {
    "x-bff-key-id": keyId,
    "x-bff-timestamp": timestamp,
    "x-bff-request-id": requestId,
    "x-bff-signature": signature,
  };
  if (body.length > 0) {
    headers["content-type"] = "application/json";
  }
  if (sessionHeaders) {
    headers["x-session-secret"] = sessionHeaders.sessionSecret;
    headers["x-csrf-token"] = sessionHeaders.csrfToken;
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
      headers,
      ...(body.length > 0 ? { body } : {}),
    });
  } catch {
    throw new AuthBffError(503, "Centre service is unavailable.");
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new AuthBffError(502, "Centre service returned an invalid response.");
  }
  if (!isRecord(data)) {
    throw new AuthBffError(502, "Centre service returned an invalid response.");
  }
  if (!response.ok) {
    const backendMessage =
      typeof data.message === "string" ? data.message : null;
    if (
      response.status === 403 &&
      backendMessage === "A role must be selected for this centre account."
    ) {
      throw new AuthBffError(
        409,
        "Choose the role you use at this centre, then try again.",
      );
    }
    if (response.status === 403) {
      throw new AuthBffError(
        403,
        AUTH_PATHS.has(path)
          ? "You could not sign in to this centre. Check your details or contact the centre administrator."
          : backendMessage ?? "You do not have permission for this action.",
      );
    }
    if (response.status === 404) {
      throw new AuthBffError(404, backendMessage ?? "Requested record was not found.");
    }
    if (response.status === 400 && !AUTH_PATHS.has(path)) {
      throw new AuthBffError(400, backendMessage ?? "Request was invalid.");
    }
    const status =
      response.status === 401 ||
      response.status === 429
        ? response.status
        : response.status >= 500
          ? 503
          : 400;
    throw new AuthBffError(
      status,
      AUTH_PATHS.has(path)
        ? "Authentication request was rejected."
        : backendMessage ?? "Centre request was rejected.",
    );
  }
  return { status: response.status, data: data as T };
}

export function validSecret(value: unknown): value is string {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(value)) {
    return false;
  }
  const decoded = Buffer.from(value, "base64url");
  return decoded.length === 32 && decoded.toString("base64url") === value;
}

export function authErrorResponse(error: unknown): Response {
  if (error instanceof AuthBffError) {
    return Response.json(
      { error: error.message },
      {
        status: error.status,
        headers: { "cache-control": "no-store" },
      },
    );
  }
  throw error;
}

export function authCookieOptions(origin: string, expires?: Date) {
  return {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "strict" as const,
    path: "/api/auth",
    ...(expires ? { expires } : {}),
  };
}
