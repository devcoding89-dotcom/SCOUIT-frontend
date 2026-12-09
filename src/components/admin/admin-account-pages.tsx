"use client";

import { useState } from "react";
import type { FormEvent } from "react";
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
  const [displayName, setDisplayName] = useState("Centre administrator");
  const [email, setEmail] = useState("admin@example.test");
  const [savedNotice, setSavedNotice] = useState("");

  function applyProfilePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedNotice(
      "Profile changes are held in this page preview only. No account data was changed.",
    );
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Review administrator identity and contact preferences."
        eyebrow="Centre account"
        title="Admin profile"
      />
      <AdminUnavailableBanner />
      <div className="preview-data-notice" role="status">
        <span aria-hidden="true">i</span>
        <p>
          <strong>Illustrative profile.</strong> The values below are examples,
          not authenticated administrator identity.
        </p>
      </div>
      <form aria-label="Administrator profile preview" className="admin-profile-form" onSubmit={applyProfilePreview}>
        <section className="admin-section admin-account-details">
          <div className="admin-section-heading">
            <div>
            <p className="admin-eyebrow">Your account</p>
              <h2>Profile information</h2>
            </div>
            <span className="admin-record-count">Preview only</span>
          </div>
          <div className="admin-profile-edit-grid">
            <label>
              Display name
              <input
                onChange={(event) => setDisplayName(event.target.value)}
                required
                value={displayName}
              />
            </label>
            <label>
              Contact email
              <input
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
          </div>
          <div className="admin-profile-preview-card">
            <span aria-hidden="true" className="admin-profile-mark">
              {displayName.trim().slice(0, 1).toUpperCase() || "A"}
            </span>
            <div>
              <strong>{displayName || "Administrator name"}</strong>
              <span>{email || "admin@example.test"}</span>
              <small>Administrator preview · not authenticated</small>
            </div>
          </div>
          {savedNotice ? (
            <p aria-live="polite" className="preview-action-notice" role="status">
              {savedNotice}
            </p>
          ) : null}
          <div className="admin-settings-submit">
            <button className="admin-button" type="submit">Apply profile preview</button>
          </div>
        </section>
      </form>
    </div>
  );
}

export function AdminSettingsPage() {
  const [brandColor, setBrandColor] = useState("#172945");
  const [savedNotice, setSavedNotice] = useState("");

  function applyPreviewSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedNotice(
      "Settings are applied to this screen preview only. Nothing was saved to the backend.",
    );
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Preview centre details and presentation preferences. Secure backend settings are not connected yet."
        eyebrow="Centre account"
        title="Settings"
      />
      <div className="preview-data-notice" role="status">
        <span aria-hidden="true">i</span>
        <p>
          <strong>Preview only.</strong> Form entries are not transmitted or
          saved. Account access, centre identity and backend settings remain
          authoritative.
        </p>
      </div>
      <form
        aria-label="Centre profile and branding preview"
        className="admin-settings-form"
        onSubmit={applyPreviewSettings}
      >
        <section className="admin-settings-card">
          <div className="admin-settings-section-title">
            <p className="admin-eyebrow">Centre details</p>
            <h2>Centre profile</h2>
            <p>Preview the public-facing centre details used in your workspace.</p>
          </div>
          <div className="admin-settings-fields">
            <label>
              Centre name
              <input defaultValue="Stoics Learning Centre (demo)" required />
            </label>
            <label>
              Contact email
              <input defaultValue="centre@example.test" required type="email" />
            </label>
            <label>
              Contact phone
              <input placeholder="Add a centre contact number" type="tel" />
            </label>
            <label>
              Website
              <input placeholder="https://" type="url" />
            </label>
          </div>
        </section>
        <section className="admin-settings-card">
          <div className="admin-settings-section-title">
            <p className="admin-eyebrow">Centre branding</p>
            <h2>Brand appearance</h2>
            <p>
              Keep Stoics navy and gold as the base identity. This colour
              control previews a centre accent only.
            </p>
          </div>
          <div className="admin-branding-controls">
            <label>
              Centre accent colour
              <span className="admin-color-input">
                <input
                  aria-label="Centre accent colour"
                  onChange={(event) => setBrandColor(event.target.value)}
                  type="color"
                  value={brandColor}
                />
                <code>{brandColor.toUpperCase()}</code>
              </span>
            </label>
            <div className="admin-brand-preview">
              <span className="admin-brand-preview-mark" style={{ backgroundColor: brandColor }}>S</span>
              <span>
                <strong>Stoics Learning Centre</strong>
                <small>Centre branding preview</small>
              </span>
            </div>
          </div>
        </section>
        <section className="admin-settings-card">
          <div className="admin-settings-section-title">
            <p className="admin-eyebrow">Notifications</p>
            <h2>Communication preferences</h2>
            <p>These preferences are only shown here; no messages will be sent.</p>
          </div>
          <div className="admin-notification-options">
            <label><input defaultChecked type="checkbox" /> Centre announcements</label>
            <label><input defaultChecked type="checkbox" /> Timetable changes</label>
            <label><input type="checkbox" /> Fee reminders</label>
          </div>
        </section>
        {savedNotice ? (
          <p aria-live="polite" className="preview-action-notice" role="status">
            {savedNotice}
          </p>
        ) : null}
        <div className="admin-settings-submit">
          <button className="admin-button" type="submit">Apply preview settings</button>
        </div>
      </form>
    </div>
  );
}
