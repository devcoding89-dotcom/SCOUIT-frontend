import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  AdminProfilePage,
  AdminSettingsPage,
  AdminSubscriptionPage,
} from "@/components/admin/admin-account-pages";
import { AdminEnquiriesPage } from "@/components/admin/admin-enquiries-page";
import { AdminResourcePage } from "@/components/admin/admin-resource-page";
import {
  adminSections,
  type AdminSectionSlug,
} from "@/content/admin-sections";

type Props = {
  params: Promise<{ section: string }>;
};

const additionalSections = [
  "enquiries",
  "subscription",
  "profile",
  "settings",
] as const;

function isAdminSectionSlug(value: string): value is AdminSectionSlug {
  return adminSections.some((section) => section.slug === value);
}

export function generateStaticParams() {
  return [
    ...adminSections.map(({ slug }) => ({ section: slug })),
    ...additionalSections.map((section) => ({ section })),
  ];
}

export const metadata: Metadata = { title: "Admin dashboard" };

async function AdminSectionContent({ params }: Props) {
  const { section } = await params;

  if (section === "enquiries") {
    return <AdminEnquiriesPage />;
  }
  if (section === "subscription") {
    return <AdminSubscriptionPage />;
  }
  if (section === "profile") {
    return <AdminProfilePage />;
  }
  if (section === "settings") {
    return <AdminSettingsPage />;
  }
  if (isAdminSectionSlug(section)) {
    return <AdminResourcePage sectionSlug={section} />;
  }

  notFound();
}

export default function AdminSectionPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" aria-label="Loading admin workspace" className="admin-page admin-loading">
          <p role="status">Loading admin workspace…</p>
        </div>
      }
    >
      <AdminSectionContent params={params} />
    </Suspense>
  );
}
