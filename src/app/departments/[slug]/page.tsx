import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DepartmentPage } from "@/components/department-page";
import {
  getDepartment,
  publishedDepartments,
} from "@/content/site-content";

type DepartmentRouteProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return publishedDepartments.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: DepartmentRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const department = getDepartment(slug);

  if (!department || department.status !== "published") {
    return { title: "Department" };
  }

  return {
    title: department.name,
    description: department.introduction,
  };
}

async function DepartmentContent({ params }: DepartmentRouteProps) {
  const { slug } = await params;
  const department = getDepartment(slug);

  if (!department || department.status !== "published") {
    notFound();
  }

  return <DepartmentPage department={department} />;
}

export default function DepartmentRoute({ params }: DepartmentRouteProps) {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" className="page-shell policy-section">
          <p role="status">Loading department information…</p>
        </div>
      }
    >
      <DepartmentContent params={params} />
    </Suspense>
  );
}
