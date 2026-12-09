"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { studentSections } from "@/content/student-sections";
import { WorkspacePreviews } from "@/components/dashboard/workspace-previews";
import { AuthSessionBadge } from "@/components/auth/auth-session-provider";

const navigationItems = [
  { href: "/student", label: "Overview", marker: "OV" },
  ...studentSections.map((section) => ({
    href: `/student/${section.slug}`,
    label: section.label,
    marker: section.marker,
  })),
  { href: "/student/studymate", label: "StudyMate", marker: "SM" },
  { href: "/student/profile", label: "My profile", marker: "PR" },
  { href: "/student/settings", label: "Settings", marker: "SE" },
];

function StudentNavigation({
  closeMenu,
}: {
  closeMenu: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="student-navigation-list">
      <p className="student-nav-heading">Student workspace</p>
      {navigationItems.map((item) => {
        const active =
          item.href === "/student"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`student-nav-link${active ? " is-active" : ""}`}
            href={item.href}
            key={item.href}
            onClick={closeMenu}
          >
            <span aria-hidden="true" className="student-nav-marker">
              {item.marker}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

function StudentNavigationFallback() {
  return (
    <div aria-hidden="true" className="student-navigation-list">
      <p className="student-nav-heading">Student workspace</p>
      <span className="student-nav-loading">Loading navigation…</span>
    </div>
  );
}

export function StudentShell({ children }: { children: ReactNode }) {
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
    <div className="student-app">
      <aside className="student-sidebar" aria-label="Student dashboard navigation">
        <Link className="student-brand" href="/student" aria-label="Student overview">
          <Image
            src="/images/stoics-logo.png"
            alt="STOICS Educational Institute and Services"
            width={1024}
            height={1024}
          />
        </Link>
        <div className="student-sidebar-caption">
          <span>Learning workspace</span>
          <strong>Student dashboard</strong>
        </div>
        <nav aria-label="Student">
          <Suspense fallback={<StudentNavigationFallback />}>
            <StudentNavigation closeMenu={() => setMenuOpen(false)} />
          </Suspense>
        </nav>
        <div className="student-sidebar-footer">
          <span aria-hidden="true">S</span>
          <div>
            <strong>Student access</strong>
            <small>Preview · not connected</small>
          </div>
        </div>
      </aside>

      {menuOpen ? (
        <button
          aria-label="Close student navigation"
          className="student-mobile-backdrop"
          onClick={() => setMenuOpen(false)}
          type="button"
        />
      ) : null}

      <div className="student-main-column">
        <header className="student-topbar">
          <button
            aria-controls="student-mobile-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            className="student-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
            <span>Menu</span>
          </button>
          <div className="student-topbar-title">
            <span>STOICS</span>
            <span aria-hidden="true">/</span>
            <strong>Student workspace</strong>
          </div>
          <div className="student-preview-badge">
            <AuthSessionBadge />
          </div>
          <WorkspacePreviews />
        </header>

        <div
          aria-hidden={!menuOpen}
          className={`student-mobile-navigation${menuOpen ? " is-open" : ""}`}
          id="student-mobile-navigation"
        >
          <nav aria-label="Mobile student">
            <Suspense fallback={<StudentNavigationFallback />}>
              <StudentNavigation closeMenu={() => setMenuOpen(false)} />
            </Suspense>
          </nav>
        </div>

        <main className="student-main" id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="student-footer">
          <span>STOICS Educational Institute and Services</span>
          <span>Student workspace · Preview only</span>
        </footer>
      </div>
    </div>
  );
}
