"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import type { CentreRole } from "@/lib/auth/session";
import { decideRoleAccess } from "@/lib/auth/access";
import { useAuthSession } from "./auth-session-provider";

export function RoleAccessBoundary({
  role,
  allowPreview,
  children,
}: {
  role: CentreRole;
  allowPreview: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const { status, workspace, error } = useAuthSession();
  const authenticatedRole = workspace?.role;
  const decision = decideRoleAccess(
    status,
    authenticatedRole ?? null,
    role,
    allowPreview,
  );
  const redirectPath =
    decision.kind === "redirect" ? decision.path : null;

  useEffect(() => {
    if (redirectPath) router.replace(redirectPath);
  }, [redirectPath, router]);

  if (decision.kind === "error") {
    return (
      <div className="role-access-message" role="alert">
        <p>{error ?? decision.message}</p>
        <button onClick={() => window.location.reload()} type="button">
          Retry
        </button>
      </div>
    );
  }

  if (decision.kind === "wait" || decision.kind === "redirect") {
    return (
      <div aria-live="polite" className="role-access-message">
        {decision.kind === "wait"
          ? decision.message
          : decision.path === "/sign-in"
            ? "Redirecting to centre sign-in…"
            : "Opening your assigned workspace…"}
      </div>
    );
  }

  return decision.kind === "render" ? children : null;
}
