"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { teacherSections } from "@/content/teacher-sections";
import { WorkspacePreviews } from "@/components/dashboard/workspace-previews";
import { AuthSessionBadge } from "@/components/auth/auth-session-provider";

const navigationItems = [
  { href: "/teacher", label: "Overview", marker: "OV" },
  ...teacherSections.map((section) => ({
    href: `/teacher/${section.slug}`,
    label: section.label,
    marker: section.marker,
  })),
  { href: "/teacher/profile", label: "My profile", marker: "PR" },
  { href: "/teacher/settings", label: "Settings", marker: "SE" },
];

function TeacherNavigation({
  closeMenu,
}: {
  closeMenu: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="teacher-navigation-list">
      <p className="teacher-nav-heading">Teaching workspace</p>
      {navigationItems.map((item) => {
        const active =
          item.href === "/teacher"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`teacher-nav-link${active ? " is-active" : ""}`}
            href={item.href}
            key={item.href}
            onClick={closeMenu}
          >
            <span aria-hidden="true" className="teacher-nav-marker">
              {item.marker}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

export function TeacherShell({ children }: { children: ReactNode }) {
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
    <div className="teacher-app">
      <aside className="teacher-sidebar" aria-label="Teacher dashboard navigation">
        <Link className="teacher-brand" href="/teacher" aria-label="Teacher overview">
          <Image
            src="/images/stoics-logo.png"
            alt="STOICS Educational Institute and Services"
            width={1024}
            height={1024}
          />
        </Link>
        <div className="teacher-sidebar-caption">
          <span>Teaching workspace</span>
          <strong>Teacher dashboard</strong>
        </div>
        <nav aria-label="Teacher">
          <Suspense fallback={<TeacherNavigationFallback />}>
            <TeacherNavigation closeMenu={() => setMenuOpen(false)} />
          </Suspense>
        </nav>
        <div className="teacher-sidebar-footer">
          <span aria-hidden="true">T</span>
          <div>
            <strong>Teacher access</strong>
            <small>Preview · not connected</small>
          </div>
        </div>
      </aside>

      {menuOpen ? (
        <button
          aria-label="Close teacher navigation"
          className="teacher-mobile-backdrop"
          onClick={() => setMenuOpen(false)}
          type="button"
        />
      ) : null}

      <div className="teacher-main-column">
        <header className="teacher-topbar">
          <button
            aria-controls="teacher-mobile-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            className="teacher-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
            <span>Menu</span>
          </button>
          <div className="teacher-topbar-title">
            <span>STOICS</span>
            <span aria-hidden="true">/</span>
            <strong>Teacher workspace</strong>
          </div>
          <div className="teacher-preview-badge">
            <AuthSessionBadge />
          </div>
          <WorkspacePreviews />
        </header>

        <div
          aria-hidden={!menuOpen}
          className={`teacher-mobile-navigation${menuOpen ? " is-open" : ""}`}
          id="teacher-mobile-navigation"
        >
          <nav aria-label="Mobile teacher">
            <Suspense fallback={<TeacherNavigationFallback />}>
              <TeacherNavigation closeMenu={() => setMenuOpen(false)} />
            </Suspense>
          </nav>
        </div>

        <main className="teacher-main" id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="teacher-footer">
          <span>STOICS Educational Institute and Services</span>
          <span>Teacher workspace · Preview only</span>
        </footer>
      </div>
    </div>
  );
}

function TeacherNavigationFallback() {
  return (
    <div aria-hidden="true" className="teacher-navigation-list">
      <p className="teacher-nav-heading">Teaching workspace</p>
      <span className="teacher-nav-loading">Loading navigation…</span>
    </div>
  );
}
