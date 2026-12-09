import { proxyCentreJson, requireParamUuid } from "@/lib/server/centre-bff";
import { authErrorResponse } from "@/lib/server/auth-bff";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const id = requireParamUuid((await context.params).id, "centreId");
    return proxyCentreJson(
      request,
      "PATCH",
      `/api/v1/super-admin/centres/${id}`,
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
