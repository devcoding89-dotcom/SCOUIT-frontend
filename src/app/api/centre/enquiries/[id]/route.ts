import {
  authErrorResponse,
  AuthBffError,
  callSignedBackend,
  readJsonObject,
} from "@/lib/server/auth-bff";
import { requireSessionBffContext } from "@/lib/server/centre-bff";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { sessionSecret, csrfToken } =
      await requireSessionBffContext(request);
    const { id } = await context.params;
    if (!UUID_PATTERN.test(id)) {
      throw new AuthBffError(400, "Invalid enquiry identifier.");
    }
    const body = await readJsonObject(request);

    const { data } = await callSignedBackend<{ enquiry: unknown }>(
      "PATCH",
      `/api/v1/enquiries/centre/${id}`,
      { status: body.status },
      { sessionSecret, csrfToken },
    );

    return Response.json(data, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    return authErrorResponse(error);
  }
}
