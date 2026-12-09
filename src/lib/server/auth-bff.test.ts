import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieStore = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStore),
}));

import { POST as login } from "@/app/api/auth/login/route";
import { POST as createChallenge } from "@/app/api/auth/challenge/route";
import { POST as loadSession } from "@/app/api/auth/session/route";
import {
  AuthBffError,
  callAuthBackend,
  getTrustedRequestContext,
} from "@/lib/server/auth-bff";

const origin = "https://stoics.example";
const edgeSecret = Buffer.alloc(32, 7);
const backendSecret = Buffer.alloc(32, 8);
const workspace = {
  userId: "123e4567-e89b-42d3-a456-426614174000",
  membershipId: "123e4567-e89b-42d3-a456-426614174001",
  role: "student",
  profile: { displayName: "Sample Student" },
  centre: {
    id: "123e4567-e89b-42d3-a456-426614174002",
    name: "Stoics Centre",
    slug: "stoics-centre",
  },
};

function signedEdgeHeaders(clientIp = "203.0.113.42") {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac("sha256", edgeSecret)
    .update(`stoics-edge-ip-v1\n${timestamp}\n${clientIp}`)
    .digest("hex");
  return {
    origin,
    "x-stoics-edge-client-ip": clientIp,
    "x-stoics-edge-timestamp": timestamp,
    "x-stoics-edge-signature": signature,
  };
}

function validSecret() {
  return Buffer.alloc(32, 9).toString("base64url");
}

describe("server authentication BFF", () => {
  beforeEach(() => {
    process.env.AUTH_TRUSTED_ORIGINS = origin;
    process.env.AUTH_EDGE_IP_HMAC_SECRET = edgeSecret.toString("base64");
    process.env.STOICS_BACKEND_API_URL = "https://backend.stoics.example";
    process.env.BFF_HMAC_KEY_ID = "test-key";
    process.env.BFF_HMAC_SECRET = backendSecret.toString("base64");
    process.env.CENTRE_SLUG = "stoics-centre";
    cookieStore.get.mockReset().mockReturnValue({
      value: "00000000-0000-4000-8000-000000000001",
    });
    cookieStore.set.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("accepts only signed edge client metadata and trusted origins", () => {
    const request = new Request(`${origin}/api/auth/challenge`, {
      headers: signedEdgeHeaders(),
    });
    expect(getTrustedRequestContext(request, true)).toEqual({
      origin,
      clientIp: "203.0.113.42",
    });

    const spoofedRequest = new Request(`${origin}/api/auth/challenge`, {
      headers: {
        ...signedEdgeHeaders(),
        "x-stoics-edge-client-ip": "198.51.100.20",
      },
    });
    expect(() => getTrustedRequestContext(spoofedRequest, true)).toThrow(
      AuthBffError,
    );

    const untrustedRequest = new Request(`${origin}/api/auth/challenge`, {
      headers: {
        ...signedEdgeHeaders(),
        origin: "https://attacker.example",
      },
    });
    expect(() => getTrustedRequestContext(untrustedRequest, true)).toThrow(
      AuthBffError,
    );
  });

  it("keeps the application secret in an HttpOnly cookie, not browser JSON", async () => {
    const sessionSecret = validSecret();
    const csrfToken = Buffer.alloc(32, 10).toString("base64url");
    const expiresAt = new Date(Date.now() + 60_000).toISOString();
    const absoluteExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60_000)
      .toISOString();
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({
        sessionSecret,
        csrfToken,
        expiresAt,
        absoluteExpiresAt,
        workspace,
        refreshToken: "must-not-reach-browser",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const request = new Request(`${origin}/api/auth/login`, {
      method: "POST",
      headers: {
        ...signedEdgeHeaders(),
        "content-type": "application/json",
        "x-csrf-token": validSecret(),
      },
      body: JSON.stringify({
        email: "student@example.test",
        password: "example-password",
      }),
    });

    const response = await login(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ csrfToken, expiresAt, workspace });
    expect(JSON.stringify(body)).not.toContain(sessionSecret);
    expect(JSON.stringify(body)).not.toContain("must-not-reach-browser");
    expect(cookieStore.set).toHaveBeenCalledTimes(2);
    expect(cookieStore.set).toHaveBeenNthCalledWith(
      1,
      "stoics_session",
      sessionSecret,
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/api/auth",
        expires: expect.any(Date),
      }),
    );
    expect(fetchMock).toHaveBeenCalledOnce();
    const backendLoginBody = JSON.parse(
      String(fetchMock.mock.calls[0]?.[1]?.body),
    ) as Record<string, unknown>;
    expect(backendLoginBody).toMatchObject({
      challengeReference: "00000000-0000-4000-8000-000000000001",
      origin,
      clientIp: "203.0.113.42",
      email: "student@example.test",
      password: "example-password",
    });
    expect(backendLoginBody).not.toHaveProperty("roleKey");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("binds a sign-in challenge to this deployment's centre slug", async () => {
    const expiresAt = new Date(Date.now() + 60_000).toISOString();
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({
        challengeReference: "00000000-0000-4000-8000-000000000001",
        challenge: validSecret(),
        expiresAt,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const response = await createChallenge(
      new Request(`${origin}/api/auth/challenge`, {
        method: "POST",
        headers: signedEdgeHeaders(),
      }),
    );

    expect(response.status).toBe(200);
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      origin,
      clientIp: "203.0.113.42",
      centreSlug: "stoics-centre",
    });
    expect(cookieStore.set).toHaveBeenCalledWith(
      "stoics_login_challenge",
      "00000000-0000-4000-8000-000000000001",
      expect.objectContaining({ httpOnly: true, maxAge: 300 }),
    );
  });

  it("offers role selection only when the backend requires it", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json(
        {
          statusCode: 403,
          message: "A role must be selected for this centre account.",
          error: "Forbidden",
        },
        { status: 403 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      callAuthBackend("/api/v1/auth/login", { email: "user@example.test" }),
    ).rejects.toMatchObject({
      status: 409,
      message: "Choose the role you use at this centre, then try again.",
    });
  });

  it("shows a centre access message when the backend denies centre membership", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json(
        {
          statusCode: 403,
          message: "Unable to sign in to this centre.",
          error: "Forbidden",
        },
        { status: 403 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      callAuthBackend("/api/v1/auth/login", { email: "user@example.test" }),
    ).rejects.toMatchObject({
      status: 403,
      message:
        "You could not sign in to this centre. Check your details or contact the centre administrator.",
    });
  });

  it("returns the backend-verified centre workspace during session bootstrap", async () => {
    cookieStore.get.mockImplementation((name: string) =>
      name === "stoics_session" ? { value: validSecret() } : undefined,
    );
    const csrfToken = validSecret();
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ userId: workspace.userId, workspace }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const response = await loadSession(
      new Request(`${origin}/api/auth/session`, {
        method: "POST",
        headers: { origin, "x-csrf-token": csrfToken },
      }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      authenticated: true,
      workspace,
    });
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({
      sessionSecret: validSecret(),
      csrfToken,
    });
  });

  it("clears the session cookie when the backend rejects the session", async () => {
    cookieStore.get.mockImplementation((name: string) =>
      name === "stoics_session" ? { value: validSecret() } : undefined,
    );
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          {
            statusCode: 403,
            message: "The centre membership for this session is no longer active.",
            error: "Forbidden",
          },
          { status: 403 },
        ),
      ),
    );

    const response = await loadSession(
      new Request(`${origin}/api/auth/session`, {
        method: "POST",
        headers: { origin, "x-csrf-token": validSecret() },
      }),
    );

    expect(response.status).toBe(403);
    expect(cookieStore.set).toHaveBeenCalledWith(
      "stoics_session",
      "",
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/api/auth",
        maxAge: 0,
      }),
    );
  });

  it("preserves the session cookie when backend validation is unavailable", async () => {
    cookieStore.get.mockImplementation((name: string) =>
      name === "stoics_session" ? { value: validSecret() } : undefined,
    );
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          { statusCode: 503, message: "Unavailable" },
          { status: 503 },
        ),
      ),
    );

    const response = await loadSession(
      new Request(`${origin}/api/auth/session`, {
        method: "POST",
        headers: { origin, "x-csrf-token": validSecret() },
      }),
    );

    expect(response.status).toBe(503);
    expect(cookieStore.set).not.toHaveBeenCalled();
  });
});
