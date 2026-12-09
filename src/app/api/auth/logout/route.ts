import { cookies } from "next/headers";
import {
  authCookieOptions,
  authErrorResponse,
  AuthBffError,
  callAuthBackend,
  getAuthCookieNames,
  getTrustedRequestContext,
  validSecret,
} from "@/lib/server/auth-bff";

export async function POST(request: Request) {
  try {
    const context = getTrustedRequestContext(request);
    const cookieStore = await cookies();
    const sessionSecret = cookieStore.get(getAuthCookieNames().session)?.value;
    const csrfToken = request.headers.get("x-csrf-token");
    if (!validSecret(sessionSecret) || !validSecret(csrfToken)) {
      throw new AuthBffError(401, "Application session is required.");
    }

    await callAuthBackend("/api/v1/auth/logout", {
      sessionSecret,
      csrfToken,
    });

    cookieStore.set(getAuthCookieNames().session, "", {
      ...authCookieOptions(context.origin),
      maxAge: 0,
    });
    cookieStore.set(getAuthCookieNames().challenge, "", {
      ...authCookieOptions(context.origin),
      maxAge: 0,
    });
    return Response.json(
      { loggedOut: true },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
