"use client";

import { AdminInfoCard, AdminPageHeader } from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { useAuthSession } from "@/components/auth/auth-session-provider";
import { StudentUnavailableBanner } from "@/components/student/student-ui";

export function StudentProfilePage() {
  const { workspace } = useAuthSession();
  const { records } = useAdminPreview();
  const student = records.students.find(
    (record) => record.membershipId === workspace?.membershipId,
  );

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Your profile information is read from your verified centre membership."
        eyebrow="Student account"
        title="My profile"
      />
      <StudentUnavailableBanner />
      {student ? (
        <section className="admin-section admin-account-details">
          <dl className="admin-detail-list">
            <div><dt>Full name</dt><dd>{student.name || "Not provided"}</dd></div>
            <div><dt>Email address</dt><dd>{student.email || "Not provided"}</dd></div>
            <div><dt>Phone number</dt><dd>{student.phone || "Not provided"}</dd></div>
            <div><dt>Learning pathway</dt><dd>{student.pathway || "Not assigned"}</dd></div>
            <div><dt>Classes</dt><dd>{student.className || "Not assigned"}</dd></div>
            <div><dt>Membership status</dt><dd>{student.status}</dd></div>
            <div><dt>Centre</dt><dd>{workspace?.centre.name ?? "Verified centre"}</dd></div>
          </dl>
          <p>Profile changes are not available here. Contact your centre administrator if this information needs correction.</p>
        </section>
      ) : (
        <section className="admin-section">
          <h2>Student profile unavailable</h2>
          <p>Your verified membership is not linked to a student record. Contact your centre administrator.</p>
        </section>
      )}
    </div>
  );
}

export function StudentSettingsPage() {
  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Account and notification preferences are not yet supported by the backend."
        eyebrow="Student account"
        title="Settings"
      />
      <StudentUnavailableBanner />
      <AdminInfoCard
        description="No settings can be changed or saved from this page yet."
        label="Preferences"
        value="Unavailable"
      />
    </div>
  );
}

export function StudentStudyMatePage() {
  return (
    <div className="admin-page">
      <AdminPageHeader
        description="StudyMate access and learning resources are not connected to the centre backend."
        eyebrow="Learning support"
        title="StudyMate"
      />
      <StudentUnavailableBanner />
      <section aria-label="StudyMate availability" className="admin-info-grid">
        <AdminInfoCard
          description="The backend does not currently provide StudyMate entitlement or subscription checks."
          label="Access status"
          value="Unavailable"
        />
        <AdminInfoCard
          description="No learning resources are shown until they are returned by an authenticated backend API."
          label="Learning resources"
          value="Not connected"
        />
      </section>
    </div>
  );
}
