import { proxyCentreJson, requireParamUuid } from "@/lib/server/centre-bff";
import { authErrorResponse } from "@/lib/server/auth-bff";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const id = requireParamUuid((await context.params).id, "feeId");
    return proxyCentreJson(request, "PATCH", `/api/v1/centre/fees/${id}/verify`);
  } catch (error) {
    return authErrorResponse(error);
  }
}
