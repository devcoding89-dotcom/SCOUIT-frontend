import { proxyCentreJson } from "@/lib/server/centre-bff";

export async function GET(request: Request) {
  return proxyCentreJson(request, "GET", "/api/v1/centre/settings");
}

export async function PATCH(request: Request) {
  return proxyCentreJson(request, "PATCH", "/api/v1/centre/settings");
}
