import Link from "next/link";
import { ContactDetails } from "@/components/contact-details";
import { DepartmentCard } from "@/components/department-card";
import { DirectorProfile } from "@/components/director-profile";
import { SiteLayout } from "@/components/site-layout";
import { departments, institution, publishedDepartments } from "@/content/site-content";

export default function Home() {
  return (
    <SiteLayout>
      <section className="home-hero">
        <div className="hero-academic-mark" aria-hidden="true">
          <span>Education</span>
          <strong>Formation</strong>
        </div>
        <div className="page-shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow light">A learning and development institute</p>
            <h1>Knowledge gains purpose through <em>formation.</em></h1>
            <p className="hero-lead">{institution.description}</p>
            <div className="hero-actions">
              <Link className="button button-gold" href="/departments">Explore our departments</Link>
              <Link className="text-action light-action" href="/admissions">Plan your enrolment <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <aside className="hero-principle">
            <span className="principle-number">01</span>
            <p>Academic excellence</p>
            <p>Character development</p>
            <p>Leadership</p>
          </aside>
        </div>
      </section>

      <section className="institution-intro page-shell section-space">
        <div>
          <p className="eyebrow">The Stoics approach</p>
          <h2>Education shaped for the whole learner.</h2>
        </div>
        <div className="intro-copy">
          <p className="lead-copy">{institution.description}</p>
          <p>{institution.learningPathways}</p>
        </div>
      </section>

      <section className="pathways-section">
        <div className="page-shell pathways-grid">
          <div className="pathways-heading">
            <p className="eyebrow light">Who we serve</p>
            <h2>Support for every stage of learning.</h2>
          </div>
          <div className="pathway-list">
            <article><span>01</span><h3>Basic education</h3></article>
            <article><span>02</span><h3>Secondary education</h3></article>
            <article><span>03</span><h3>College and university pathways</h3></article>
            <article><span>04</span><h3>Home and online learning</h3></article>
          </div>
        </div>
      </section>

      <section className="philosophy-section page-shell section-space">
        <div className="philosophy-label"><p className="eyebrow">Our philosophy</p></div>
        <blockquote>
          “{institution.tagline}”
          <cite>Stoics Educational Institute and Services</cite>
        </blockquote>
      </section>

      <section className="departments-section section-space">
        <div className="page-shell">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Departments</p>
              <h2>Learning, guided with purpose.</h2>
            </div>
            <Link className="text-action" href="/departments">View all departments <span aria-hidden="true">→</span></Link>
          </div>
          <div className="department-grid featured-departments">
            {publishedDepartments.map((department) => (
              <DepartmentCard department={department} index={departments.indexOf(department) + 1} key={department.slug} />
            ))}
          </div>
        </div>
      </section>

      <section className="examination-section">
        <div className="page-shell examination-grid">
          <div className="examination-copy">
            <p className="eyebrow">Academic and examination support</p>
            <h2>Registration guidance for important learning pathways.</h2>
            <p>Stoics provides registration guidance and assistance for UTME, WAEC, NECO and NABTEB. Actual registration must follow authorised official procedures.</p>
            <Link className="text-action" href="/admissions">View admissions information <span aria-hidden="true">→</span></Link>
          </div>
          <div className="examination-seal" aria-label="Examination registrations">
            <span>UTME</span><span>WAEC</span><span>NECO</span><span>NABTEB</span>
          </div>
        </div>
      </section>

      <section className="online-section page-shell section-space">
        <div className="online-visual" aria-hidden="true">
          <div className="online-window"><span /><span /><span /></div>
          <p>Local and international<br />learning support</p>
        </div>
        <div className="online-copy">
          <p className="eyebrow">Online education</p>
          <h2>Where learning can continue beyond the classroom.</h2>
          <p>Stoics supports learners locally and internationally through structured online learning support.</p>
          <Link className="text-action" href="/departments/online-education">Explore online education <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="teacher-training section-space">
        <div className="page-shell teacher-grid">
          <div>
            <p className="eyebrow light">Teacher development</p>
            <h2>Supporting the people who shape learners.</h2>
          </div>
          <p>Details about teacher training and educational development are awaiting institute confirmation.</p>
          <Link className="text-action light-action" href="/departments">View department overview <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="director-section section-space">
        <div className="page-shell">
          <div className="section-heading-row director-heading">
            <div><p className="eyebrow">Leadership</p><h2>From the institute&apos;s director.</h2></div>
          </div>
          <DirectorProfile />
        </div>
      </section>

      <section className="values-section page-shell section-space">
        <div><p className="eyebrow">Why choose Stoics</p><h2>Formed through disciplined learning.</h2></div>
        <div className="values-list">
          {institution.mission.replace("Its mission includes ", "").replace(".", "").split(", ").map((value, index) => (
            <article key={value}><span>0{index + 1}</span><h3>{value.charAt(0).toUpperCase() + value.slice(1)}</h3></article>
          ))}
        </div>
      </section>

      <section className="admissions-cta">
        <div className="page-shell admissions-cta-grid">
          <div><p className="eyebrow light">Admissions</p><h2>Begin a conversation about learning support.</h2></div>
          <Link className="button button-gold" href="/admissions">Explore admissions</Link>
        </div>
      </section>

      <section className="contact-section page-shell section-space">
        <div><p className="eyebrow">Contact the institute</p><h2>We welcome enquiries.</h2></div>
        <ContactDetails />
      </section>
    </SiteLayout>
  );
}
