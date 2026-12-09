import Link from "next/link";
import type { Department } from "@/content/site-content";

export function DepartmentCard({
  department,
  index,
}: {
  department: Department;
  index: number;
}) {
  const content = (
    <>
      <span className="department-card-index">{String(index).padStart(2, "0")}</span>
      <h3>{department.name}</h3>
      {department.status === "draft" ? (
        <span className="department-status">Details to be confirmed</span>
      ) : (
        <span className="department-card-action">Explore department</span>
      )}
    </>
  );

  if (department.status === "draft") {
    return <article className="department-card is-draft">{content}</article>;
  }

  return (
    <Link
      className="department-card"
      href={`/departments/${department.slug}`}
    >
      {content}
    </Link>
  );
}
