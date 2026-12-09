"use client";

import { useState } from "react";
import type { FormEvent } from "react";

const programmeOptions = [
  "Academic and Tutorial Services",
  "Language, Literacy and Communication Centre",
  "Online Education",
  "UTME / WAEC / NECO / NABTEB Guidance",
  "General enquiry",
] as const;

const learningMethodOptions = [
  { value: "in_person", label: "In-person classes (Ilorin centre)" },
  { value: "online", label: "Online learning support" },
  { value: "home_lesson", label: "Home lessons" },
  { value: "undecided", label: "Not sure yet — advise me" },
] as const;

export function EnquiryPreview({
  sourcePage = "admissions",
}: {
  sourcePage?: "admissions" | "contact";
}) {
  const [programme, setProgramme] = useState<string>(programmeOptions[0]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [preferredLearningMethod, setPreferredLearningMethod] =
    useState("in_person");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/public/enquiries", {
        method: "POST",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          programme,
          fullName,
          email,
          phone: phone.trim() || undefined,
          whatsappNumber: whatsappNumber.trim() || undefined,
          preferredLearningMethod,
          message,
          sourcePage,
        }),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const errorText =
          typeof body === "object" &&
          body !== null &&
          "error" in body &&
          typeof body.error === "string"
            ? body.error
            : "We could not submit your enquiry right now. Please try again or contact us on WhatsApp.";
        throw new Error(errorText);
      }

      setFeedback({
        kind: "success",
        text: "Thank you. Your enquiry has been received by Stoics Educational Institute. Online enrolment and payments are not processed here; our admissions team will follow up via email or WhatsApp.",
      });
      setFullName("");
      setEmail("");
      setPhone("");
      setWhatsappNumber("");
      setMessage("");
    } catch (caught) {
      setFeedback({
        kind: "error",
        text:
          caught instanceof Error
            ? caught.message
            : "We could not submit your enquiry. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="enquiry-preview" aria-labelledby="enquiry-title">
      <div className="enquiry-heading">
        <p className="eyebrow">
          {sourcePage === "admissions" ? "Admissions enquiry" : "Contact enquiry"}
        </p>
        <h2 id="enquiry-title">Start a conversation with Stoics.</h2>
        <p>
          Submit your programme interest and contact preferences below. This is
          an enquiry form only; formal registration and payment guidance are
          completed directly with the institute.
        </p>
      </div>
      <form className="enquiry-form" onSubmit={handleSubmit}>
        <label>
          Programme or service
          <select
            disabled={submitting}
            name="programme"
            onChange={(event) => setProgramme(event.target.value)}
            value={programme}
          >
            {programmeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label>
          Preferred learning method
          <select
            disabled={submitting}
            name="preferredLearningMethod"
            onChange={(event) => setPreferredLearningMethod(event.target.value)}
            value={preferredLearningMethod}
          >
            {learningMethodOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Student or parent full name
          <input
            autoComplete="name"
            disabled={submitting}
            maxLength={160}
            name="fullName"
            onChange={(event) => setFullName(event.target.value)}
            required
            type="text"
            value={fullName}
          />
        </label>
        <label>
          Email address
          <input
            autoComplete="email"
            disabled={submitting}
            maxLength={320}
            name="email"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </label>
        <label>
          Telephone number (optional)
          <input
            autoComplete="tel"
            disabled={submitting}
            maxLength={40}
            name="phone"
            onChange={(event) => setPhone(event.target.value)}
            type="tel"
            value={phone}
          />
        </label>
        <label>
          WhatsApp number (optional)
          <input
            disabled={submitting}
            maxLength={40}
            name="whatsappNumber"
            onChange={(event) => setWhatsappNumber(event.target.value)}
            placeholder="Include country code if outside Nigeria"
            type="tel"
            value={whatsappNumber}
          />
        </label>
        <label>
          How can we help?
          <textarea
            disabled={submitting}
            maxLength={2000}
            name="message"
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Share the learner's current class or examination goal and preferred schedule."
            required
            rows={4}
            value={message}
          />
        </label>
        {feedback ? (
          <p
            className={`enquiry-feedback ${
              feedback.kind === "success" ? "is-success" : "is-error"
            }`}
            role={feedback.kind === "error" ? "alert" : "status"}
          >
            {feedback.text}
          </p>
        ) : null}
        <button
          className="button button-olive"
          disabled={submitting}
          type="submit"
        >
          {submitting ? "Submitting enquiry…" : "Send enquiry"}
        </button>
      </form>
    </section>
  );
}
