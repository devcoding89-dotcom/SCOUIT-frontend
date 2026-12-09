"use client";

export default function StudentError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="admin-page">
      <section
        aria-labelledby="student-error-title"
        className="admin-error-panel"
        role="alert"
      >
        <p className="admin-eyebrow">Workspace unavailable</p>
        <h1 id="student-error-title">The student page could not be loaded.</h1>
        <p>
          No changes were made. Try loading this page again. If the issue
          continues, contact the centre administrator.
        </p>
        <button className="admin-button" onClick={reset} type="button">
          Try again
        </button>
      </section>
    </div>
  );
}
