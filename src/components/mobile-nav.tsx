"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Element &&
        !event.target.closest(".mobile-nav")
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [open]);

  return (
    <div className="mobile-nav">
      <button
        className="menu-button"
        type="button"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setOpen((current) => !current)}
        ref={menuButtonRef}
      >
        <span className="menu-button-label">Menu</span>
        <span className="menu-icon" aria-hidden="true">
          <span />
          <span />
        </span>
      </button>
      {open ? (
        <nav id="mobile-navigation" className="mobile-navigation" aria-label="Mobile navigation">
          <Link href="/about" onClick={() => setOpen(false)}>About</Link>
          <Link href="/departments" onClick={() => setOpen(false)}>Departments</Link>
          <Link href="/admissions" onClick={() => setOpen(false)}>Admissions</Link>
          <Link href="/contact" onClick={() => setOpen(false)}>Contact</Link>
          <Link href="/sign-in" onClick={() => setOpen(false)}>Centre sign-in</Link>
          <div className="mobile-nav-portals">
            <span>Portal previews</span>
            <Link href="/admin" onClick={() => setOpen(false)}>Admin portal</Link>
            <Link href="/teacher" onClick={() => setOpen(false)}>Teacher portal</Link>
            <Link href="/student" onClick={() => setOpen(false)}>Student portal</Link>
          </div>
          <Link className="mobile-nav-cta" href="/admissions" onClick={() => setOpen(false)}>
            Enquire now
          </Link>
        </nav>
      ) : null}
    </div>
  );
}
