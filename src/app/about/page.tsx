import type { Metadata } from "next";
import { DirectorProfile } from "@/components/director-profile";
import { SiteLayout } from "@/components/site-layout";
import { institution } from "@/content/site-content";

export const metadata: Metadata = { title: "About Stoics", description: institution.description };

export default function AboutPage() {
  return (
    <SiteLayout>
      <section className="page-hero">
        <div className="page-shell">
          <p className="eyebrow light">About Stoics</p>
          <h1>Learning, character and formation.</h1>
          <p className="page-lead">{institution.description}</p>
        </div>
      </section>

      <section className="institution-intro page-shell section-space">
        <div><p className="eyebrow">The Institute</p><h2>Structured academic support.</h2></div>
        <div className="intro-copy"><p className="lead-copy">{institution.description}</p><p>{institution.learningPathways}</p></div>
      </section>

      <section className="section-tint">
        <div className="institution-intro page-shell section-space">
          <div><p className="eyebrow">Our values</p><h2>Education is formation.</h2></div>
          <div className="intro-copy"><p className="lead-copy">“Education is not just knowledge, it is formation.”</p><p>{institution.mission}</p><p>The institute-approved explanation of the name “Stoics” is pending confirmation.</p></div>
        </div>
      </section>

      <section className="content-section page-shell">
        <p className="eyebrow">Institute and services</p>
        <h2 className="section-title">Academic development with personal purpose.</h2>
        <div className="about-panels">
          <article className="content-panel"><h3>The Institute</h3><p>{institution.description}</p></article>
          <article className="content-panel"><h3>Services</h3><p>{institution.learningPathways}</p></article>
        </div>
      </section>

      <section className="director-section section-space">
        <div className="page-shell"><p className="eyebrow">Founder and Director</p><h2 className="section-title">Leadership for a learning community.</h2><DirectorProfile /></div>
      </section>
    </SiteLayout>
  );
}
