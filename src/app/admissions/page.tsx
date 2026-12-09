import type { Metadata } from "next";
import { EnquiryPreview } from "@/components/enquiry-preview";
import { SiteLayout } from "@/components/site-layout";
import { institution } from "@/content/site-content";

export const metadata: Metadata = { title: "Admissions", description: `Admissions information for ${institution.name}.` };

export default function AdmissionsPage() {
  return (
    <SiteLayout>
      <section className="page-hero">
        <div className="page-shell"><p className="eyebrow light">Admissions</p><h1>Begin a purposeful learning journey.</h1><p className="page-lead">{institution.learningPathways}</p></div>
      </section>
      <section className="institution-intro page-shell section-space">
        <div><p className="eyebrow">Examination pathways</p><h2>Guidance before registration.</h2></div>
        <div className="intro-copy"><p className="lead-copy">Registration guidance and assistance for UTME, WAEC, NECO and NABTEB.</p><p>Actual registration must follow authorised official procedures.</p></div>
      </section>
      <div className="page-shell"><EnquiryPreview sourcePage="admissions" /></div>
    </SiteLayout>
  );
}
