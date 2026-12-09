"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { AdminInfoCard, AdminPageHeader } from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { TeacherUnavailableBanner } from "@/components/teacher/teacher-ui";

const demoTeacherId = "tch-001";

export function TeacherProfilePage() {
  const { records } = useAdminPreview();
  const teacher = records.teachers.find((record) => record.id === demoTeacherId);
  const [name, setName] = useState(teacher?.name ?? "");
  const [email, setEmail] = useState(teacher?.email ?? "");
  const [notice, setNotice] = useState("");

  function applyProfilePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Profile edits are shown in this page preview only. No account data was changed.");
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Review the illustrative teacher details and assigned sample classes."
        eyebrow="Teacher account · demo preview"
        title="My profile"
      />
      <TeacherUnavailableBanner />
      {teacher ? (
        <form aria-label="Teacher profile preview" className="admin-section admin-account-details" onSubmit={applyProfilePreview}>
          <div className="admin-section-heading"><div><p className="admin-eyebrow">Sample teacher</p><h2>Teaching profile</h2></div><span className="admin-record-count">Not authenticated</span></div>
          <div className="admin-profile-edit-grid">
            <label>Full name<input onChange={(event) => setName(event.target.value)} required value={name} /></label>
            <label>Email address<input onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></label>
          </div>
          <dl className="admin-detail-list">
            <div><dt>Subject specialism</dt><dd>{teacher.specialism}</dd></div>
            <div><dt>Assigned sample classes</dt><dd>{teacher.classes || "No class assigned"}</dd></div>
            <div><dt>Sample status</dt><dd>{teacher.status}</dd></div>
            <div><dt>Centre</dt><dd>Stoics Learning Centre (demo)</dd></div>
          </dl>
          <div className="admin-profile-preview-card"><span aria-hidden="true" className="admin-profile-mark">{name.trim().slice(0, 1).toUpperCase() || "T"}</span><div><strong>{name || "Sample teacher"}</strong><span>{email || "No sample email"}</span><small>Teacher preview · not authenticated</small></div></div>
          {notice ? <p aria-live="polite" className="preview-action-notice" role="status">{notice}</p> : null}
          <div className="admin-settings-submit"><button className="admin-button" type="submit">Apply profile preview</button></div>
        </form>
      ) : (
        <section className="admin-section"><h2>Sample teacher unavailable</h2><p>The demo teacher record has been removed. No real teacher identity is loaded.</p></section>
      )}
    </div>
  );
}

export function TeacherSettingsPage() {
  const [lessonUpdates, setLessonUpdates] = useState(true);
  const [announcementUpdates, setAnnouncementUpdates] = useState(true);
  const [notice, setNotice] = useState("");

  function applySettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Preference changes apply to this page preview only. No notification or account settings were saved.");
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Preview teaching and communication preferences without changing a real account."
        eyebrow="Teacher account · demo preview"
        title="Settings"
      />
      <TeacherUnavailableBanner />
      <form aria-label="Teacher settings preview" className="admin-settings-form" onSubmit={applySettings}>
        <section className="admin-settings-card">
          <div className="admin-settings-section-title"><p className="admin-eyebrow">Notifications</p><h2>Teaching updates</h2><p>Toggle the sample preference state shown on this page.</p></div>
          <label className="preview-setting-toggle"><input checked={lessonUpdates} onChange={(event) => setLessonUpdates(event.target.checked)} type="checkbox" /> Timetable and attendance reminders</label>
          <label className="preview-setting-toggle"><input checked={announcementUpdates} onChange={(event) => setAnnouncementUpdates(event.target.checked)} type="checkbox" /> Centre announcement updates</label>
        </section>
        <section className="admin-settings-card">
          <div className="admin-settings-section-title"><p className="admin-eyebrow">Account security</p><h2>Authentication and access</h2><p>Authentication and centre membership must be managed by the central backend.</p></div>
          <AdminInfoCard description="This preview cannot change credentials, permissions or centre access." label="Account access" value="Backend managed" />
        </section>
        {notice ? <p aria-live="polite" className="preview-action-notice" role="status">{notice}</p> : null}
        <div className="admin-settings-submit"><button className="admin-button" type="submit">Apply settings preview</button></div>
      </form>
    </div>
  );
}
