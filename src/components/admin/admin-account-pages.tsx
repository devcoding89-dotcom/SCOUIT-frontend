import {
  AdminDisabledAction,
  AdminInfoCard,
  AdminPageHeader,
  AdminUnavailableBanner,
} from "@/components/admin/admin-ui";

export function AdminSubscriptionPage() {
  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Review the centre plan and the services currently available to your institution."
        eyebrow="Centre account"
        title="StudyMate & subscription"
      />
      <AdminUnavailableBanner />
      <section aria-label="Subscription and StudyMate status" className="admin-info-grid">
        <AdminInfoCard
          description="Subscription information will be loaded from the centre account service."
          label="Centre subscription"
          value="Status unavailable"
        />
        <AdminInfoCard
          description="Access availability must be confirmed by the backend."
          label="StudyMate access"
          value="Status unavailable"
        />
      </section>
      <section className="admin-section admin-account-details">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">Plan details</p>
            <h2>Centre service information</h2>
          </div>
          <AdminDisabledAction>Manage subscription</AdminDisabledAction>
        </div>
        <dl className="admin-detail-list">
          <div><dt>Plan</dt><dd>Not connected</dd></div>
          <div><dt>Renewal date</dt><dd>Not connected</dd></div>
          <div><dt>Billing contact</dt><dd>Not connected</dd></div>
          <div><dt>StudyMate entitlement</dt><dd>Not connected</dd></div>
        </dl>
      </section>
    </div>
  );
}

export function AdminProfilePage() {
  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Administrator profile editing is unavailable until a protected account service is connected."
        eyebrow="Centre account"
        title="Admin profile"
      />
      <AdminUnavailableBanner />
      <AdminInfoCard
        description="No illustrative identity or editable values are shown. Sign-in confirms your centre role."
        label="Profile editing"
        value="Unavailable"
      />
    </div>
  );
}

export function AdminSettingsPage() {
  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Centre profile, branding and communication settings are unavailable until a protected settings service is connected."
        eyebrow="Centre account"
        title="Settings"
      />
      <AdminUnavailableBanner />
      <AdminInfoCard
        description="Settings remain unchanged until the backend exposes authorized settings operations."
        label="Centre settings"
        value="Unavailable"
      />
    </div>
  );
}
