import type { Metadata } from "next";
import { SiteLayout } from "@/components/site-layout";

export const metadata: Metadata = { title: "Child Safeguarding", description: "Child safeguarding policy placeholder for STOICS Educational Institute and Services." };
export default function ChildSafeguardingPage() {
  return <SiteLayout><section className="page-hero"><div className="page-shell"><p className="eyebrow light">Safeguarding</p><h1>Child Safeguarding</h1><p className="page-lead">Policy document pending approval.</p></div></section><section className="content-section page-shell"><div className="policy-placeholder" role="note">This is a placeholder, not the institute&apos;s completed child safeguarding policy. The approved policy and relevant contact information must be supplied before publication.</div></section></SiteLayout>;
}
