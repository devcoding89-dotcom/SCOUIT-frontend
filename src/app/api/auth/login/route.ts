import { cookies } from "next/headers";
import {
  authCookieOptions,
  authErrorResponse,
  AuthBffError,
  callAuthBackend,
  getAuthCookieNames,
  getTrustedRequestContext,
  readJsonObject,
  validSecret,
} from "@/lib/server/auth-bff";
import { parseCentreWorkspace } from "@/lib/auth/session";

interface LoginResponse {
  sessionSecret: string;
  csrfToken: string;
  expiresAt: string;
  absoluteExpiresAt: string;
  workspace: unknown;
}

export async function POST(request: Request) {
  try {
    const context = getTrustedRequestContext(request, true);
    const body = await readJsonObject(request);
    const email = body.email;
    const password = body.password;
    const roleKey = body.roleKey;
    const challenge = request.headers.get("x-csrf-token");
    const challengeReference = (await cookies()).get(
      getAuthCookieNames().challenge,
    )?.value;

    if (
      typeof email !== "string" ||
      email.length < 3 ||
      email.length > 320 ||
      typeof password !== "string" ||
      password.length === 0 ||
      password.length > 1024 ||
      (roleKey !== undefined &&
        (typeof roleKey !== "string" ||
          !["centre_admin", "teacher", "student", "parent"].includes(roleKey))) ||
      !validSecret(challenge) ||
      !challengeReference ||
      !/^[0-9a-f-]{36}$/i.test(challengeReference)
    ) {
      throw new AuthBffError(400, "Login request is incomplete.");
    }

    const { data } = await callAuthBackend<LoginResponse>(
      "/api/v1/auth/login",
      {
        challengeReference,
        challenge,
        origin: context.origin,
        clientIp: context.clientIp,
        email,
        password,
        ...(typeof roleKey === "string" ? { roleKey } : {}),
      },
    );
    const workspace = parseCentreWorkspace(data.workspace);
    if (
      !validSecret(data.sessionSecret) ||
      !validSecret(data.csrfToken) ||
      !workspace ||
      typeof data.absoluteExpiresAt !== "string" ||
      !Number.isFinite(Date.parse(data.absoluteExpiresAt))
    ) {
      throw new Error("Authentication service returned an invalid session.");
    }
    const expiresAt = new Date(data.absoluteExpiresAt);
    if (expiresAt.getTime() <= Date.now()) {
      throw new Error("Authentication service returned an expired session.");
    }

    const cookieStore = await cookies();
    const cookieOptions = authCookieOptions(context.origin, expiresAt);
    cookieStore.set(
      getAuthCookieNames().session,
      data.sessionSecret,
      cookieOptions,
    );
    cookieStore.set(getAuthCookieNames().challenge, "", {
      ...authCookieOptions(context.origin),
      maxAge: 0,
    });

    return Response.json(
      {
        csrfToken: data.csrfToken,
        expiresAt: data.expiresAt,
        workspace,
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
