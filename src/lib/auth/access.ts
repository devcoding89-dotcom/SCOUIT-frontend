import { dashboardPath, type CentreRole } from "./session";

export type SessionStatus =
  | "loading"
  | "unauthenticated"
  | "authenticated"
  | "error";

export type RoleAccessDecision =
  | { kind: "render" }
  | { kind: "wait"; message: string }
  | { kind: "redirect"; path: string }
  | { kind: "error"; message: string };

export function decideRoleAccess(
  status: SessionStatus,
  activeRole: CentreRole | null,
  requiredRole: CentreRole,
  allowPreview: boolean,
): RoleAccessDecision {
  if (status === "loading") {
    return { kind: "wait", message: "Verifying centre access…" };
  }
  if (status === "error") {
    return {
      kind: "error",
      message: "We could not verify your centre session. Please try again.",
    };
  }
  if (status === "unauthenticated") {
    return allowPreview
      ? { kind: "render" }
      : { kind: "redirect", path: "/sign-in" };
  }
  if (!activeRole) {
    return {
      kind: "error",
      message: "Your centre workspace could not be verified. Please sign in again.",
    };
  }
  if (activeRole !== requiredRole) {
    return { kind: "redirect", path: dashboardPath(activeRole) };
  }
  return { kind: "render" };
}
