import type { Metadata } from "next";
import { ContactDetails } from "@/components/contact-details";
import { EnquiryPreview } from "@/components/enquiry-preview";
import { SiteLayout } from "@/components/site-layout";
import { institution } from "@/content/site-content";

export const metadata: Metadata = { title: "Contact Stoics", description: `Contact ${institution.name}.` };

export default function ContactPage() {
  return (
    <SiteLayout>
      <section className="page-hero"><div className="page-shell"><p className="eyebrow light">Contact</p><h1>Speak with Stoics.</h1><p className="page-lead">{institution.address}</p></div></section>
      <section className="contact-page-layout page-shell">
        <div><p className="eyebrow">Get in touch</p><h2>Contact information</h2><p>Reach the institute directly or send an admissions or general enquiry below.</p></div>
        <ContactDetails />
      </section>
      <div className="page-shell"><EnquiryPreview sourcePage="contact" /></div>
    </SiteLayout>
  );
}
