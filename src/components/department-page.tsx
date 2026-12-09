import Link from "next/link";
import type { Department } from "@/content/site-content";
import { ContactDetails } from "@/components/contact-details";
import { SiteLayout } from "@/components/site-layout";

export function DepartmentPage({ department }: { department: Department }) {
  return (
    <SiteLayout>
      <section className="page-hero">
        <div className="page-shell">
          <p className="eyebrow">Department</p>
          <h1>{department.name}</h1>
          <p className="page-lead">{department.introduction}</p>
        </div>
      </section>
      <div className="page-shell department-content">
        {department.services && department.services.length > 0 ? (
          <section className="detail-section">
            <p className="eyebrow">Services</p>
            <h2>Learning support</h2>
            <ul className="detail-list">
              {department.services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {department.programmes && department.programmes.length > 0 ? (
          <section className="detail-section">
            <p className="eyebrow">Courses and programmes</p>
            <ul className="detail-list">
              {department.programmes.map((programme) => (
                <li key={programme}>{programme}</li>
              ))}
            </ul>
          </section>
        ) : (
          <section className="detail-section">
            <p className="eyebrow">Courses and programmes</p>
            <p>Details to be confirmed by the institute.</p>
          </section>
        )}

        <section className="detail-section">
          <p className="eyebrow">Who we serve</p>
          <p>{department.targetLearners ?? "Details to be confirmed."}</p>
        </section>

        <section className="detail-section">
          <p className="eyebrow">Programme duration and fees</p>
          <p>
            Duration: {department.duration ?? "To be confirmed."}
            <br />
            Fees: {department.fees ?? "To be confirmed."}
          </p>
        </section>

        <section className="department-enquiry">
          <div>
            <p className="eyebrow">Enquiries</p>
            <h2>Ask about this department</h2>
            <p>
              Contact the institute for confirmed programme and enrolment
              information.
            </p>
          </div>
          <Link className="button button-olive" href="/contact">
            Contact Stoics
          </Link>
        </section>
      </div>
      <section className="contact-band">
        <div className="page-shell">
          <p className="eyebrow">Contact the institute</p>
          <ContactDetails />
        </div>
      </section>
    </SiteLayout>
  );
}
