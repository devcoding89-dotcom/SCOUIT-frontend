import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="admin-page">
      <section className="admin-error-panel">
        <p className="admin-eyebrow">Not found</p>
        <h1>This admin page is not available.</h1>
        <p>Choose an available section from the dashboard navigation.</p>
        <Link className="admin-button" href="/admin">
          Return to overview
        </Link>
      </section>
    </div>
  );
}
