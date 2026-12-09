import { proxyCentreJson } from "@/lib/server/centre-bff";

export async function GET(request: Request) {
  return proxyCentreJson(request, "GET", "/api/v1/parent/children");
}
