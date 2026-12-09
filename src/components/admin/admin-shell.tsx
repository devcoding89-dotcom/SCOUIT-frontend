"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { adminSections } from "@/content/admin-sections";
import { WorkspacePreviews } from "@/components/dashboard/workspace-previews";
import { AuthSessionBadge } from "@/components/auth/auth-session-provider";

const primaryNavigation = [
  { href: "/admin", label: "Overview", marker: "OV" },
  ...adminSections.map((section) => ({
    href: `/admin/${section.slug}`,
    label: section.shortLabel,
    marker: section.shortLabel.slice(0, 2).toUpperCase(),
  })),
  { href: "/admin/enquiries", label: "Enquiries", marker: "EN" },
];

const accountNavigation = [
  { href: "/admin/subscription", label: "StudyMate & subscription", marker: "ST" },
  { href: "/admin/profile", label: "Admin profile", marker: "PR" },
  { href: "/admin/settings", label: "Settings", marker: "SE" },
];

function NavigationLinks({
  closeMenu,
}: {
  closeMenu: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      <div className="admin-nav-group">
        <p className="admin-nav-heading">Centre operations</p>
        {primaryNavigation.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={`admin-nav-link${active ? " is-active" : ""}`}
              href={item.href}
              key={item.href}
              onClick={closeMenu}
            >
              <span className="admin-nav-marker" aria-hidden="true">
                {item.marker}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
      <div className="admin-nav-group admin-nav-account">
        <p className="admin-nav-heading">Centre account</p>
        {accountNavigation.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={`admin-nav-link${active ? " is-active" : ""}`}
              href={item.href}
              key={item.href}
              onClick={closeMenu}
            >
              <span className="admin-nav-marker" aria-hidden="true">
                {item.marker}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <div className="admin-app">
      <aside className="admin-sidebar" aria-label="Admin dashboard navigation">
        <Link className="admin-brand" href="/admin" aria-label="Stoics admin overview">
          <Image
            src="/images/stoics-logo.png"
            alt="STOICS Educational Institute and Services"
            width={1024}
            height={1024}
          />
        </Link>
        <div className="admin-sidebar-caption">
          <span>Management workspace</span>
          <strong>Admin dashboard</strong>
        </div>
        <nav className="admin-navigation" aria-label="Admin">
          <NavigationLinks closeMenu={() => setMenuOpen(false)} />
        </nav>
        <div className="admin-sidebar-footer">
          <span className="admin-sidebar-footer-mark" aria-hidden="true">
            S
          </span>
          <div>
            <strong>Stoics Institute</strong>
            <span>Centre workspace</span>
          </div>
        </div>
      </aside>

      {menuOpen ? (
        <button
          aria-label="Close admin navigation"
          className="admin-mobile-backdrop"
          onClick={() => setMenuOpen(false)}
          type="button"
        />
      ) : null}

      <div className="admin-main-column">
        <header className="admin-topbar">
          <button
            aria-controls="admin-mobile-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            className="admin-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
            <span className="admin-menu-label">Menu</span>
          </button>
          <div className="admin-topbar-title">
            <span>STOICS</span>
            <span aria-hidden="true">/</span>
            <strong>Admin workspace</strong>
          </div>
          <div className="admin-preview-badge">
            <AuthSessionBadge />
          </div>
          <WorkspacePreviews />
        </header>

        <div
          className={`admin-mobile-navigation${menuOpen ? " is-open" : ""}`}
          id="admin-mobile-navigation"
          aria-hidden={!menuOpen}
        >
          <nav aria-label="Mobile admin">
            <NavigationLinks closeMenu={() => setMenuOpen(false)} />
          </nav>
        </div>

        <main className="admin-main" id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="admin-footer">
          <span>STOICS Educational Institute and Services</span>
          <span>Admin workspace · Preview only</span>
        </footer>
      </div>
    </div>
  );
}
