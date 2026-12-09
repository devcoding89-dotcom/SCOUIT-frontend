import Link from "next/link";

export default function StudentNotFound() {
  return (
    <div className="admin-page">
      <section className="admin-error-panel">
        <p className="admin-eyebrow">Not found</p>
        <h1>This student page is not available.</h1>
        <p>Choose an available section from the student navigation.</p>
        <Link className="admin-button" href="/student">
          Return to overview
        </Link>
      </section>
    </div>
  );
}
