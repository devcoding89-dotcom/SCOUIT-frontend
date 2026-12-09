import {
  authErrorResponse,
  AuthBffError,
  callSignedBackend,
  getTrustedRequestContext,
  readJsonObject,
} from "@/lib/server/auth-bff";

export async function POST(request: Request) {
  try {
    const context = getTrustedRequestContext(request, true);
    const centreSlug = process.env.CENTRE_SLUG?.trim();
    if (!centreSlug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(centreSlug)) {
      throw new AuthBffError(503, "Centre enquiry service is not configured.");
    }

    const body = await readJsonObject(request);
    const { data, status } = await callSignedBackend<{
      id: string;
      status: string;
      createdAt: string;
    }>("POST", "/api/v1/enquiries/public", {
      centreSlug,
      origin: context.origin,
      clientIp: context.clientIp,
      programme: body.programme,
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      whatsappNumber: body.whatsappNumber,
      preferredLearningMethod: body.preferredLearningMethod,
      message: body.message,
      sourcePage: body.sourcePage,
    });

    return Response.json(data, {
      status,
      headers: { "cache-control": "no-store" },
    });
  } catch (error) {
    return authErrorResponse(error);
  }
}
