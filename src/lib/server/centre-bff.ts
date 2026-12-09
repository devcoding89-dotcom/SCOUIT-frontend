import { cookies } from "next/headers";
import {
  authErrorResponse,
  AuthBffError,
  callSignedBackend,
  getAuthCookieNames,
  getTrustedReadContext,
  getTrustedRequestContext,
  readJsonObject,
  validSecret,
} from "./auth-bff";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function requireSessionBffContext(request: Request): Promise<{
  origin: string;
  sessionSecret: string;
  csrfToken: string;
}> {
  const { origin } =
    request.method === "GET"
      ? getTrustedReadContext(request)
      : getTrustedRequestContext(request);
  const sessionSecret = (await cookies()).get(
    getAuthCookieNames().session,
  )?.value;
  const csrfToken = request.headers.get("x-csrf-token");
  if (!validSecret(sessionSecret) || !validSecret(csrfToken)) {
    throw new AuthBffError(401, "Application session is required.");
  }
  return { origin, sessionSecret, csrfToken };
}

export function requireParamUuid(value: string, label = "identifier"): string {
  if (!UUID_PATTERN.test(value)) {
    throw new AuthBffError(400, `Invalid ${label}.`);
  }
  return value;
}

export async function proxyCentreJson(
  request: Request,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  backendPath: string,
): Promise<Response> {
  try {
    const { sessionSecret, csrfToken } =
      await requireSessionBffContext(request);
    const payload =
      method === "POST" || method === "PATCH"
        ? await readJsonObject(request)
        : undefined;
    const { data, status } = await callSignedBackend<Record<string, unknown>>(
      method,
      backendPath,
      payload,
      { sessionSecret, csrfToken },
    );
    return Response.json(data, {
      status,
      headers: { "cache-control": "no-store" },
    });
  } catch (error) {
    return authErrorResponse(error);
  }
}
