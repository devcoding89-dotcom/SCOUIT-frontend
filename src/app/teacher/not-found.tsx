import Link from "next/link";

export default function TeacherNotFound() {
  return (
    <div className="admin-page">
      <section className="admin-error-panel">
        <p className="admin-eyebrow">Not found</p>
        <h1>This teacher page is not available.</h1>
        <p>Choose an available section from the teacher navigation.</p>
        <Link className="admin-button" href="/teacher">
          Return to overview
        </Link>
      </section>
    </div>
  );
}
