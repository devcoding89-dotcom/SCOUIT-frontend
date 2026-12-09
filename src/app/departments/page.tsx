import type { Metadata } from "next";
import { DepartmentCard } from "@/components/department-card";
import { SiteLayout } from "@/components/site-layout";
import { departments } from "@/content/site-content";

export const metadata: Metadata = { title: "Departments", description: "Explore the departments of STOICS EDUCATIONAL INSTITUTE AND SERVICES." };

export default function DepartmentsPage() {
  return (
    <SiteLayout>
      <section className="page-hero"><div className="page-shell"><p className="eyebrow light">Ten departments</p><h1>Specialised learning, connected by purpose.</h1><p className="page-lead">Programme details will be published when confirmed by the institute.</p></div></section>
      <section className="page-shell section-space">
        <div className="department-list">{departments.map((department,index) => <DepartmentCard department={department} index={index+1} key={department.slug} />)}</div>
      </section>
    </SiteLayout>
  );
}
