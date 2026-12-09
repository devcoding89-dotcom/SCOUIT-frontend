import { proxyCentreJson, requireParamUuid } from "@/lib/server/centre-bff";
import { authErrorResponse } from "@/lib/server/auth-bff";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const id = requireParamUuid((await context.params).id, "timetableSessionId");
    return proxyCentreJson(request, "DELETE", `/api/v1/centre/timetable/${id}`);
  } catch (error) {
    return authErrorResponse(error);
  }
}
