import { proxyCentreJson, requireParamUuid } from "@/lib/server/centre-bff";
import { authErrorResponse } from "@/lib/server/auth-bff";

export async function GET(
  request: Request,
  context: { params: Promise<{ studentId: string }> },
) {
  try {
    const studentId = requireParamUuid(
      (await context.params).studentId,
      "studentId",
    );
    return proxyCentreJson(
      request,
      "GET",
      `/api/v1/parent/children/${studentId}/summary`,
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
