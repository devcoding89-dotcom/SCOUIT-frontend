export type CentreRole = "centre_admin" | "teacher" | "student" | "parent";

export interface CentreWorkspace {
  userId: string;
  membershipId: string;
  role: CentreRole;
  profile: { displayName: string | null };
  centre: { id: string; name: string; slug: string };
}

const roles = new Set<CentreRole>(["centre_admin", "teacher", "student", "parent"]);
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseCentreWorkspace(value: unknown): CentreWorkspace | null {
  if (!isRecord(value)) return null;
  const profile = value.profile;
  const centre = value.centre;
  if (!isRecord(profile) || !isRecord(centre)) return null;
  if (
    typeof value.userId !== "string" ||
    !uuidPattern.test(value.userId) ||
    typeof value.membershipId !== "string" ||
    !uuidPattern.test(value.membershipId) ||
    typeof value.role !== "string" ||
    !roles.has(value.role as CentreRole) ||
    (profile.displayName !== null &&
      typeof profile.displayName !== "string") ||
    typeof centre.id !== "string" ||
    !uuidPattern.test(centre.id) ||
    typeof centre.name !== "string" ||
    typeof centre.slug !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(centre.slug)
  ) {
    return null;
  }
  return {
    userId: value.userId,
    membershipId: value.membershipId,
    role: value.role as CentreRole,
    profile: { displayName: profile.displayName },
    centre: {
      id: centre.id,
      name: centre.name,
      slug: centre.slug,
    },
  };
}

export function dashboardPath(role: CentreRole): string {
  return role === "centre_admin" ? "/admin" : `/${role}`;
}
