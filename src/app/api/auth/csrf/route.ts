import { cookies } from "next/headers";
import {
  authErrorResponse,
  AuthBffError,
  callAuthBackend,
  getAuthCookieNames,
  getTrustedRequestContext,
  validSecret,
} from "@/lib/server/auth-bff";

interface CsrfResponse {
  csrfToken: string;
}

export async function POST(request: Request) {
  try {
    getTrustedRequestContext(request);
    const sessionSecret = (await cookies()).get(
      getAuthCookieNames().session,
    )?.value;
    if (!validSecret(sessionSecret)) {
      throw new AuthBffError(401, "Application session is required.");
    }

    const { data } = await callAuthBackend<CsrfResponse>(
      "/api/v1/auth/csrf/bootstrap",
      { sessionSecret },
    );
    if (!validSecret(data.csrfToken)) {
      throw new Error("Authentication service returned an invalid CSRF token.");
    }
    return Response.json(
      { csrfToken: data.csrfToken },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
