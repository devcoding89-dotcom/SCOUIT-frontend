import type { ReactNode } from "react";
import Link from "next/link";

type DashboardRole = "admin" | "teacher" | "student";

export function DashboardWelcome({
  role,
  eyebrow,
  title,
  description,
  asideTitle,
  asideDescription,
  links,
}: {
  role: DashboardRole;
  eyebrow: string;
  title: string;
  description: string;
  asideTitle: string;
  asideDescription: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <section className={`dashboard-welcome dashboard-welcome-${role}`}>
      <div className="dashboard-welcome-copy">
        <p className="admin-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="dashboard-welcome-links">
          {links.map((link, index) => (
            <Link
              className={index === 0 ? "dashboard-welcome-primary" : "dashboard-welcome-secondary"}
              href={link.href}
              key={link.href}
            >
              {link.label}
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </div>
      <aside className="dashboard-welcome-aside">
        <span className="dashboard-welcome-mark" aria-hidden="true">
          {role === "admin" ? "A" : role === "teacher" ? "T" : "S"}
        </span>
        <span className="dashboard-welcome-status">Preview workspace</span>
        <strong>{asideTitle}</strong>
        <p>{asideDescription}</p>
      </aside>
    </section>
  );
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="admin-page-header">
      <div>
        <p className="admin-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="admin-page-description">{description}</p>
      </div>
      {action ? <div className="admin-page-action">{action}</div> : null}
    </header>
  );
}

export function AdminUnavailableBanner() {
  return (
    <div className="admin-unavailable" role="status">
      <span className="admin-status-mark" aria-hidden="true">
        !
      </span>
      <div>
        <strong>Secure account services are not connected</strong>
        <p>
          Centre and administrator account records are not loaded here.
          Unavailable actions remain inactive until secure backend services
          authorize them.
        </p>
      </div>
    </div>
  );
}

export function AdminStatCard({
  label,
  note,
}: {
  label: string;
  note: string;
}) {
  return (
    <article className="admin-stat-card" aria-label={`${label}: unavailable`}>
      <span className="admin-stat-value" aria-hidden="true">
        —
      </span>
      <span className="admin-stat-label">{label}</span>
      <span className="admin-stat-note">{note}</span>
    </article>
  );
}

export function AdminEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="admin-empty-state">
      <span className="admin-empty-symbol" aria-hidden="true">
        —
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

export function AdminDisabledAction({ children }: { children: ReactNode }) {
  return (
    <button
      className="admin-button admin-button-disabled"
      type="button"
      disabled
      title="This action will be enabled after secure backend integration."
    >
      {children}
    </button>
  );
}

export function AdminDataTable({
  columns,
  emptyTitle,
  emptyDescription,
}: {
  columns: readonly string[];
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <div className="admin-table-frame">
      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th scope="col" key={column}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={columns.length}>
                <AdminEmptyState
                  title={emptyTitle}
                  description={emptyDescription}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminInfoCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <article className="admin-info-card">
      <span className="admin-info-label">{label}</span>
      <strong>{value}</strong>
      <p>{description}</p>
    </article>
  );
}
