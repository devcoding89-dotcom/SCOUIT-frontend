"use client";

import { useEffect, useState } from "react";
import { useAuthSession } from "@/components/auth/auth-session-provider";
import { AdminEmptyState, AdminPageHeader } from "@/components/admin/admin-ui";

interface LinkedChild {
  id: string;
  fullName: string;
  learningPathway: string | null;
  status: string;
  relationship: string;
}

interface ChildSummary {
  student: { id: string; full_name: string; learning_pathway: string | null; status: string } | null;
  attendance: Array<{ status: string; created_at: string }>;
  fees: Array<{ id: string; fee_item: string; amount_ngn: number; due_date: string; status: string }>;
  assessments: Array<{ id: string; status: string; score: number | null; max_score: number | null; feedback: string | null }>;
}

export default function ParentPortalPage() {
  const { status, workspace, getCsrfToken, logout } = useAuthSession();
  const [children, setChildren] = useState<LinkedChild[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [summary, setSummary] = useState<ChildSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const csrf = getCsrfToken();
    if (status !== "authenticated" || !csrf) return;
    let cancelled = false;

    void fetch("/api/parent/children", {
      method: "GET",
      cache: "no-store",
      headers: { "x-csrf-token": csrf },
    })
      .then((res) => res.json())
      .then((data: { children?: LinkedChild[] }) => {
        if (cancelled) return;
        const list = Array.isArray(data.children) ? data.children : [];
        setChildren(list);
        if (list[0]) setSelectedId(list[0].id);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load linked student records.");
      });

    return () => {
      cancelled = true;
    };
  }, [getCsrfToken, status]);

  useEffect(() => {
    const csrf = getCsrfToken();
    if (status !== "authenticated" || !csrf || !selectedId) return;
    let cancelled = false;

    void fetch(`/api/parent/children/${selectedId}/summary`, {
      method: "GET",
      cache: "no-store",
      headers: { "x-csrf-token": csrf },
    })
      .then((res) => res.json())
      .then((data: ChildSummary) => {
        if (!cancelled) setSummary(data);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load child summary.");
      });

    return () => {
      cancelled = true;
    };
  }, [getCsrfToken, selectedId, status]);

  return (
    <main className="admin-page" id="main-content">
      <AdminPageHeader
        eyebrow={workspace?.centre.name ?? "Parent workspace"}
        title="Parent & guardian portal"
        description="View attendance updates, fee records, and academic assessments for your linked children."
        action={
          status === "authenticated" ? (
            <button className="admin-button" onClick={() => void logout()} type="button">
              Sign out
            </button>
          ) : undefined
        }
      />

      {error ? (
        <p className="role-access-message" role="alert">
          {error}
        </p>
      ) : null}

      {status !== "authenticated" ? (
        <AdminEmptyState
          title="Sign in required for parent records"
          description="Parent and guardian accounts only display children explicitly linked to your verified centre membership."
        />
      ) : children.length === 0 ? (
        <AdminEmptyState
          title="No linked students found"
          description="Contact your centre administrator to link your account to your child's student profile."
        />
      ) : (
        <>
          <div className="admin-toolbar">
            <label htmlFor="parent-child-select">
              Select child{" "}
              <select
                id="parent-child-select"
                onChange={(event) => setSelectedId(event.target.value)}
                value={selectedId ?? ""}
              >
                {children.map((child) => (
                  <option key={child.id} value={child.id}>
                    {child.fullName} ({child.relationship})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {summary ? (
            <div className="admin-stat-grid">
              <article className="admin-stat-card">
                <span className="admin-stat-label">Recent attendance entries</span>
                <strong className="admin-stat-value">{summary.attendance.length}</strong>
                <span className="admin-stat-note">
                  {summary.attendance.filter((a) => a.status === "present").length} present
                </span>
              </article>
              <article className="admin-stat-card">
                <span className="admin-stat-label">Fee records</span>
                <strong className="admin-stat-value">{summary.fees.length}</strong>
                <span className="admin-stat-note">
                  {summary.fees.filter((f) => f.status === "outstanding").length} outstanding
                </span>
              </article>
              <article className="admin-stat-card">
                <span className="admin-stat-label">Assessments</span>
                <strong className="admin-stat-value">{summary.assessments.length}</strong>
                <span className="admin-stat-note">
                  {summary.assessments.filter((a) => a.status === "graded").length} graded
                </span>
              </article>
            </div>
          ) : null}
        </>
      )}
    </main>
  );
}
