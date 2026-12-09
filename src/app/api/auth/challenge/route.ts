import { cookies } from "next/headers";
import {
  authCookieOptions,
  authErrorResponse,
  AuthBffError,
  callAuthBackend,
  getAuthCookieNames,
  getTrustedRequestContext,
} from "@/lib/server/auth-bff";

interface ChallengeResponse {
  challengeReference: string;
  challenge: string;
  expiresAt: string;
}

export async function POST(request: Request) {
  try {
    const context = getTrustedRequestContext(request, true);
    const centreSlug = process.env.CENTRE_SLUG?.trim();
    if (!centreSlug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(centreSlug)) {
      throw new AuthBffError(503, "Centre sign-in is not configured.");
    }
    const { data } = await callAuthBackend<ChallengeResponse>(
      "/api/v1/auth/login-challenges",
      {
        origin: context.origin,
        clientIp: context.clientIp,
        centreSlug,
      },
    );
    if (
      typeof data.challengeReference !== "string" ||
      typeof data.challenge !== "string" ||
      typeof data.expiresAt !== "string"
    ) {
      throw new Error("Authentication service returned an invalid challenge.");
    }

    const cookieStore = await cookies();
    cookieStore.set(
      getAuthCookieNames().challenge,
      data.challengeReference,
      {
        ...authCookieOptions(context.origin, new Date(data.expiresAt)),
        maxAge: 300,
      },
    );
    return Response.json(
      { challenge: data.challenge, expiresAt: data.expiresAt },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
