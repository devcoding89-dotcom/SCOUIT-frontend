import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { MobileNav } from "@/components/mobile-nav";
import { PortalMenu } from "@/components/portal-menu";
import { institution } from "@/content/site-content";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label={`${institution.name} home`}>
            <Image
              className="brand-logo"
              src="/images/stoics-logo.png"
              alt="STOICS Educational Institute and Services logo"
              width={1024}
              height={1024}
              priority
            />
          </Link>
          <nav className="site-nav" aria-label="Main navigation">
            <Link href="/about">About</Link>
            <Link href="/departments">Departments</Link>
            <Link href="/admissions">Admissions</Link>
            <Link href="/contact">Contact</Link>
            <PortalMenu />
            <Link className="nav-cta" href="/admissions">Enquire now</Link>
          </nav>
          <MobileNav />
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>{children}</main>
      <footer className="site-footer">
        <div className="footer-inner">
          <Link className="footer-brand" href="/" aria-label="STOICS home">
            <Image
              className="footer-logo"
              src="/images/stoics-logo.png"
              alt="STOICS Educational Institute and Services logo"
              width={1024}
              height={1024}
            />
            <span>Education is not just knowledge, it is formation.</span>
          </Link>
          <div className="footer-links">
            <div className="footer-link-group" aria-label="Footer navigation">
              <Link href="/about">About</Link>
              <Link href="/departments">Departments</Link>
              <Link href="/admissions">Admissions</Link>
              <Link href="/contact">Contact</Link>
            </div>
            <div className="footer-link-group" aria-label="Centre access">
              <Link href="/sign-in">Centre sign-in</Link>
              <Link href="/admin">Admin portal</Link>
              <Link href="/teacher">Teacher portal</Link>
              <Link href="/student">Student portal</Link>
            </div>
            <div className="footer-link-group">
              <Link href="/privacy-policy">Privacy Policy</Link>
              <Link href="/child-safeguarding">Child Safeguarding</Link>
            </div>
          </div>
        </div>
        <div className="footer-meta page-shell">
          <span>{institution.address}</span>
          <span>© Stoics Educational Institute and Services</span>
        </div>
      </footer>
    </>
  );
}
