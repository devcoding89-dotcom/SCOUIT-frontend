"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { AdminInfoCard, AdminPageHeader } from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { StudentUnavailableBanner } from "@/components/student/student-ui";

const demoStudentId = "stu-001";

export function StudentProfilePage() {
  const { records } = useAdminPreview();
  const student = records.students.find((record) => record.id === demoStudentId);
  const [name, setName] = useState(student?.name ?? "");
  const [email, setEmail] = useState(student?.email ?? "");
  const [phone, setPhone] = useState(student?.phone ?? "");
  const [notice, setNotice] = useState("");

  function applyProfilePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Profile edits are shown in this page preview only. No account data was changed.");
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Review the illustrative student details used by this local workspace preview."
        eyebrow="Student account · demo preview"
        title="My profile"
      />
      <StudentUnavailableBanner />
      {student ? (
        <form aria-label="Student profile preview" className="admin-section admin-account-details" onSubmit={applyProfilePreview}>
          <div className="admin-section-heading">
            <div><p className="admin-eyebrow">Sample learner</p><h2>Personal information</h2></div>
            <span className="admin-record-count">Not authenticated</span>
          </div>
          <div className="admin-profile-edit-grid">
            <label>Full name<input onChange={(event) => setName(event.target.value)} required value={name} /></label>
            <label>Email address<input onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></label>
            <label>Phone number<input onChange={(event) => setPhone(event.target.value)} type="tel" value={phone} /></label>
          </div>
          <dl className="admin-detail-list">
            <div><dt>Learning pathway</dt><dd>{student.pathway}</dd></div>
            <div><dt>Sample class</dt><dd>{student.className || "Not assigned"}</dd></div>
            <div><dt>Sample status</dt><dd>{student.status}</dd></div>
            <div><dt>Centre</dt><dd>Stoics Learning Centre (demo)</dd></div>
          </dl>
          <div className="admin-profile-preview-card">
            <span aria-hidden="true" className="admin-profile-mark">{name.trim().slice(0, 1).toUpperCase() || "S"}</span>
            <div><strong>{name || "Sample student"}</strong><span>{email || "No sample email"}</span><small>Student preview · not authenticated</small></div>
          </div>
          {notice ? <p aria-live="polite" className="preview-action-notice" role="status">{notice}</p> : null}
          <div className="admin-settings-submit"><button className="admin-button" type="submit">Apply profile preview</button></div>
        </form>
      ) : (
        <section className="admin-section"><h2>Sample learner unavailable</h2><p>The demo profile record has been removed. No real student identity is loaded.</p></section>
      )}
    </div>
  );
}

export function StudentSettingsPage() {
  const [learningUpdates, setLearningUpdates] = useState(true);
  const [announcementUpdates, setAnnouncementUpdates] = useState(true);
  const [notice, setNotice] = useState("");

  function applySettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Preference changes apply to this page preview only. No notification or account settings were saved.");
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Preview learning and communication preferences without changing a real account."
        eyebrow="Student account · demo preview"
        title="Settings"
      />
      <StudentUnavailableBanner />
      <form aria-label="Student settings preview" className="admin-settings-form" onSubmit={applySettings}>
        <section className="admin-settings-card">
          <div className="admin-settings-section-title"><p className="admin-eyebrow">Notifications</p><h2>Learning updates</h2><p>Toggle the sample preference state shown on this page.</p></div>
          <label className="preview-setting-toggle"><input checked={learningUpdates} onChange={(event) => setLearningUpdates(event.target.checked)} type="checkbox" /> Timetable and learning activity reminders</label>
          <label className="preview-setting-toggle"><input checked={announcementUpdates} onChange={(event) => setAnnouncementUpdates(event.target.checked)} type="checkbox" /> Centre announcement updates</label>
        </section>
        <section className="admin-settings-card">
          <div className="admin-settings-section-title"><p className="admin-eyebrow">Account security</p><h2>Authentication and access</h2><p>Account access, passwords and centre membership must be managed by the central backend.</p></div>
          <AdminInfoCard description="This preview cannot change credentials, permissions or centre access." label="Account access" value="Backend managed" />
        </section>
        {notice ? <p aria-live="polite" className="preview-action-notice" role="status">{notice}</p> : null}
        <div className="admin-settings-submit"><button className="admin-button" type="submit">Apply settings preview</button></div>
      </form>
    </div>
  );
}

export function StudentStudyMatePage() {
  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Explore the StudyMate interface. Access remains unconfirmed and is never granted by this frontend preview."
        eyebrow="Learning support · demo preview"
        title="StudyMate"
      />
      <StudentUnavailableBanner />
      <section aria-label="StudyMate access" className="admin-info-grid">
        <AdminInfoCard description="This preview does not grant, imply or test StudyMate access." label="Access status" value="Not confirmed" />
        <AdminInfoCard description="The backend must confirm centre subscription and student entitlement." label="Centre subscription" value="Not connected" />
      </section>
      <section aria-labelledby="student-studymate-resources" className="admin-section">
        <div className="admin-section-heading"><div><p className="admin-eyebrow">Learning area</p><h2 id="student-studymate-resources">Study resources</h2></div><span className="admin-record-count">Access not confirmed</span></div>
        <div className="student-study-resource-grid">
          {[
            { subject: "Mathematics", title: "Practice and revision", note: "Topic-based study material" },
            { subject: "Language", title: "Reading and comprehension", note: "Guided literacy activities" },
            { subject: "Study skills", title: "Plan your learning", note: "Revision and study planning" },
          ].map((resource) => (
            <article className="student-study-resource" key={resource.title}>
              <span className="admin-eyebrow">{resource.subject}</span><h3>{resource.title}</h3><p>{resource.note}</p><span className="student-study-resource-lock">Access status required</span>
            </article>
          ))}
        </div>
        <p className="student-study-explanation">Resource cards are interface previews, not a grant of access. The backend must confirm your authenticated account, centre membership and applicable access status before learning content can be opened. No subscription rule is assumed here.</p>
      </section>
    </div>
  );
}
