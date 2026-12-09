import type { Metadata } from "next";
import { SiteLayout } from "@/components/site-layout";

export const metadata: Metadata = { title: "Privacy Policy", description: "Privacy policy placeholder for STOICS Educational Institute and Services." };
export default function PrivacyPolicyPage() {
  return <SiteLayout><section className="page-hero"><div className="page-shell"><p className="eyebrow light">Privacy</p><h1>Privacy Policy</h1><p className="page-lead">Policy document pending approval.</p></div></section><section className="content-section page-shell"><div className="policy-placeholder" role="note">This is a placeholder, not the institute&apos;s completed privacy policy. Approved policy text must be supplied and reviewed before personal information is collected through this website.</div></section></SiteLayout>;
}
