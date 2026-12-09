"use client";

import Link from "next/link";
import { useAuthSession } from "@/components/auth/auth-session-provider";

const workspaces = [
  { href: "/admin", label: "Admin", description: "Centre operations" },
  { href: "/teacher", label: "Teacher", description: "Teaching workspace" },
  { href: "/student", label: "Student", description: "Learning workspace" },
];

export function WorkspacePreviews() {
  const { status } = useAuthSession();
  if (status !== "unauthenticated") return null;

  return (
    <details className="workspace-previews">
      <summary>
        <span aria-hidden="true" className="workspace-previews-mark">↗</span>
        <span>Workspaces</span>
      </summary>
      <div className="workspace-previews-panel">
        <p>Preview workspaces</p>
        {workspaces.map((workspace) => (
          <Link href={workspace.href} key={workspace.href}>
            <strong>{workspace.label}</strong>
            <span>{workspace.description}</span>
          </Link>
        ))}
        <small>Preview navigation only — no sign-in or role access is configured.</small>
      </div>
    </details>
  );
}
