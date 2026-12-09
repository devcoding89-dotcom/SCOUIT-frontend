import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieStore = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStore),
}));

import { POST as submitPublicEnquiry } from "@/app/api/public/enquiries/route";
import { GET as listCentreEnquiries } from "@/app/api/centre/enquiries/route";
import { PATCH as updateCentreEnquiry } from "@/app/api/centre/enquiries/[id]/route";

const origin = "https://stoics.example";
const edgeSecret = Buffer.alloc(32, 7);
const backendSecret = Buffer.alloc(32, 8);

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

describe("enquiries BFF routes", () => {
  beforeEach(() => {
    process.env.AUTH_TRUSTED_ORIGINS = origin;
    process.env.AUTH_EDGE_IP_HMAC_SECRET = edgeSecret.toString("base64");
    process.env.STOICS_BACKEND_API_URL = "https://backend.stoics.example";
    process.env.BFF_HMAC_KEY_ID = "test-key";
    process.env.BFF_HMAC_SECRET = backendSecret.toString("base64");
    process.env.CENTRE_SLUG = "stoics";
    cookieStore.get.mockReset();
    cookieStore.set.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("forwards public enquiries with server CENTRE_SLUG and signed edge IP", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json(
        {
          id: "123e4567-e89b-42d3-a456-426614174010",
          status: "new",
          createdAt: "2026-12-09T14:00:00.000Z",
        },
        { status: 201 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const request = new Request(`${origin}/api/public/enquiries`, {
      method: "POST",
      headers: {
        ...signedEdgeHeaders(),
        "content-type": "application/json",
      },
      body: JSON.stringify({
        programme: "Online Education",
        fullName: "Tomi Adeyemi",
        email: "tomi@example.com",
        preferredLearningMethod: "online",
        message: "Enquiring about WAEC classes",
        sourcePage: "admissions",
      }),
    });

    const response = await submitPublicEnquiry(request);
    expect(response.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0]!;
    const sent = JSON.parse(String((init as RequestInit).body));
    expect(sent.centreSlug).toBe("stoics");
    expect(sent.origin).toBe(origin);
    expect(sent.clientIp).toBe("203.0.113.42");
  });

  it("requires valid session cookie and CSRF token for centre enquiries", async () => {
    cookieStore.get.mockReturnValue(undefined);
    const unauthResponse = await listCentreEnquiries(
      new Request(`${origin}/api/centre/enquiries`, {
        method: "GET",
        headers: { origin },
      }),
    );
    expect(unauthResponse.status).toBe(401);

    const sessionSecret = Buffer.alloc(32, 9).toString("base64url");
    const csrfToken = Buffer.alloc(32, 10).toString("base64url");
    cookieStore.get.mockReturnValue({ value: sessionSecret });
    const fetchMock = vi
      .fn()
      .mockResolvedValue(Response.json({ enquiries: [] }));
    vi.stubGlobal("fetch", fetchMock);

    const authResponse = await listCentreEnquiries(
      new Request(`${origin}/api/centre/enquiries?status=new`, {
        method: "GET",
        headers: { referer: `${origin}/admin/enquiries`, "x-csrf-token": csrfToken },
      }),
    );
    expect(authResponse.status).toBe(200);
    const [targetUrl, init] = fetchMock.mock.calls[0]!;
    expect(targetUrl).toBe(
      "https://backend.stoics.example/api/v1/enquiries/centre?status=new",
    );
    expect((init as RequestInit).headers).toMatchObject({
      "x-session-secret": sessionSecret,
      "x-csrf-token": csrfToken,
    });
  });

  it("validates UUID params before forwarding enquiry status updates", async () => {
    const sessionSecret = Buffer.alloc(32, 9).toString("base64url");
    const csrfToken = Buffer.alloc(32, 10).toString("base64url");
    cookieStore.get.mockReturnValue({ value: sessionSecret });

    const invalidResponse = await updateCentreEnquiry(
      new Request(`${origin}/api/centre/enquiries/not-a-uuid`, {
        method: "PATCH",
        headers: {
          origin,
          "content-type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify({ status: "contacted" }),
      }),
      { params: Promise.resolve({ id: "not-a-uuid" }) },
    );
    expect(invalidResponse.status).toBe(400);
  });
});
