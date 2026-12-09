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
import { parseCentreWorkspace } from "@/lib/auth/session";

interface SessionResponse {
  userId: string;
  workspace: unknown | null;
}

function clearSessionCookie(
  cookieStore: Awaited<ReturnType<typeof cookies>>,
  origin: string,
) {
  cookieStore.set(getAuthCookieNames().session, "", {
    ...authCookieOptions(origin),
    maxAge: 0,
  });
}

export async function POST(request: Request) {
  try {
    const context = getTrustedRequestContext(request);
    const cookieStore = await cookies();
    const sessionSecret = cookieStore.get(getAuthCookieNames().session)?.value;
    const csrfToken = request.headers.get("x-csrf-token");
    if (!validSecret(sessionSecret) || !validSecret(csrfToken)) {
      throw new AuthBffError(401, "Application session is required.");
    }

    let data: SessionResponse;
    try {
      ({ data } = await callAuthBackend<SessionResponse>(
        "/api/v1/auth/session/validate",
        { sessionSecret, csrfToken },
      ));
    } catch (error) {
      if (
        error instanceof AuthBffError &&
        (error.status === 401 || error.status === 403)
      ) {
        clearSessionCookie(cookieStore, context.origin);
      }
      throw error;
    }
    if (data.workspace === null) {
      clearSessionCookie(cookieStore, context.origin);
      return Response.json(
        { authenticated: false, workspace: null },
        { headers: { "cache-control": "no-store" } },
      );
    }
    const workspace = parseCentreWorkspace(data.workspace);
    if (!workspace || workspace.userId !== data.userId) {
      throw new Error("Authentication service returned an invalid workspace.");
    }
    return Response.json(
      { authenticated: true, workspace },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
