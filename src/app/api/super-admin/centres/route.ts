import { proxyCentreJson } from "@/lib/server/centre-bff";

export async function GET(request: Request) {
  return proxyCentreJson(request, "GET", "/api/v1/super-admin/centres");
}

export async function POST(request: Request) {
  return proxyCentreJson(request, "POST", "/api/v1/super-admin/centres");
}
