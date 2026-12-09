"use client";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="admin-page">
      <section aria-labelledby="admin-error-title" className="admin-error-panel" role="alert">
        <p className="admin-eyebrow">Workspace unavailable</p>
        <h1 id="admin-error-title">The admin page could not be loaded.</h1>
        <p>
          No changes were made. Try loading this page again; if the issue
          continues, contact the platform administrator.
        </p>
        <button className="admin-button" onClick={reset} type="button">
          Try again
        </button>
      </section>
    </div>
  );
}
