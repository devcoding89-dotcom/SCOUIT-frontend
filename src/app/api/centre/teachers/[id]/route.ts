import { proxyCentreJson, requireParamUuid } from "@/lib/server/centre-bff";
import { authErrorResponse } from "@/lib/server/auth-bff";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const id = requireParamUuid((await context.params).id, "teacherId");
    return proxyCentreJson(request, "PATCH", `/api/v1/centre/teachers/${id}`);
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const id = requireParamUuid((await context.params).id, "teacherId");
    return proxyCentreJson(request, "DELETE", `/api/v1/centre/teachers/${id}`);
  } catch (error) {
    return authErrorResponse(error);
  }
}
