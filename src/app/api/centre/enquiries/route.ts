import {
  authErrorResponse,
  callSignedBackend,
} from "@/lib/server/auth-bff";
import { requireSessionBffContext } from "@/lib/server/centre-bff";

export async function GET(request: Request) {
  try {
    const { sessionSecret, csrfToken } =
      await requireSessionBffContext(request);
    const url = new URL(request.url);
    const statusParam = url.searchParams.get("status");
    const query = statusParam
      ? `?status=${encodeURIComponent(statusParam)}`
      : "";

    const { data } = await callSignedBackend<{ enquiries: unknown[] }>(
      "GET",
      `/api/v1/enquiries/centre${query}`,
      undefined,
      { sessionSecret, csrfToken },
    );

    return Response.json(data, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    return authErrorResponse(error);
  }
}
