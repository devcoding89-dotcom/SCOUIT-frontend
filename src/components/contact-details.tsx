import { institution } from "@/content/site-content";

export function ContactDetails() {
  return (
    <div className="contact-grid">
      <section className="contact-card">
        <span className="contact-label">Visit</span>
        <address>{institution.address}</address>
      </section>
      <section className="contact-card">
        <span className="contact-label">Call</span>
        <a href={`tel:${institution.telephone}`}>{institution.telephone}</a>
      </section>
      <section className="contact-card">
        <span className="contact-label">WhatsApp</span>
        <a
          className="button button-olive contact-whatsapp"
          href={`https://wa.me/${institution.whatsappDigits}`}
          rel="noreferrer"
          target="_blank"
        >
          WhatsApp · {institution.whatsapp}
        </a>
      </section>
      <section className="contact-card">
        <span className="contact-label">Email</span>
        <a href={`mailto:${institution.email}`}>{institution.email}</a>
      </section>
    </div>
  );
}
