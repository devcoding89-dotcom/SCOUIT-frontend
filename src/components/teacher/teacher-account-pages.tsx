"use client";

import { AdminInfoCard, AdminPageHeader } from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { useAuthSession } from "@/components/auth/auth-session-provider";
import { TeacherUnavailableBanner } from "@/components/teacher/teacher-ui";

export function TeacherProfilePage() {
  const { workspace } = useAuthSession();
  const { records } = useAdminPreview();
  const teacher = records.teachers.find(
    (record) => record.membershipId === workspace?.membershipId,
  );

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Your profile information is read from your verified centre membership."
        eyebrow="Teacher account"
        title="My profile"
      />
      <TeacherUnavailableBanner />
      {teacher ? (
        <section className="admin-section admin-account-details">
          <dl className="admin-detail-list">
            <div><dt>Full name</dt><dd>{teacher.name || "Not provided"}</dd></div>
            <div><dt>Email address</dt><dd>{teacher.email || "Not provided"}</dd></div>
            <div><dt>Phone number</dt><dd>{teacher.phone || "Not provided"}</dd></div>
            <div><dt>Subject specialism</dt><dd>{teacher.specialism || "Not provided"}</dd></div>
            <div><dt>Assigned classes</dt><dd>{teacher.classes || "Not assigned"}</dd></div>
            <div><dt>Membership status</dt><dd>{teacher.status}</dd></div>
            <div><dt>Centre</dt><dd>{workspace?.centre.name ?? "Verified centre"}</dd></div>
          </dl>
          <p>Profile changes are not available here. Contact your centre administrator if this information needs correction.</p>
        </section>
      ) : (
        <section className="admin-section">
          <h2>Teacher profile unavailable</h2>
          <p>Your verified membership is not linked to a teacher record. Contact your centre administrator.</p>
        </section>
      )}
    </div>
  );
}

export function TeacherSettingsPage() {
  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Account and notification preferences are not yet supported by the backend."
        eyebrow="Teacher account"
        title="Settings"
      />
      <TeacherUnavailableBanner />
      <AdminInfoCard
        description="No settings can be changed or saved from this page yet."
        label="Preferences"
        value="Unavailable"
      />
    </div>
  );
}
