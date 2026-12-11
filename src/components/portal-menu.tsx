"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

const portals = [
  { href: "/admin", label: "Admin portal", description: "Centre operations" },
  { href: "/teacher", label: "Teacher portal", description: "Teaching workspace" },
  { href: "/student", label: "Student portal", description: "Learning workspace" },
];

export function PortalMenu() {
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      if (
        menuRef.current?.open &&
        event.target instanceof Node &&
        !menuRef.current.contains(event.target)
      ) {
        menuRef.current.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  function closeOnEscape(event: React.KeyboardEvent<HTMLDetailsElement>) {
    if (event.key !== "Escape" || !menuRef.current?.open) return;
    event.preventDefault();
    menuRef.current.open = false;
    menuRef.current.querySelector("summary")?.focus();
  }

  return (
    <details
      className="public-portal-menu"
      onKeyDown={closeOnEscape}
      ref={menuRef}
    >
      <summary>Portals</summary>
      <div className="public-portal-panel">
        <p>Choose your portal</p>
        {portals.map((portal) => (
          <Link href={portal.href} key={portal.href}>
            <strong>{portal.label}</strong>
            <span>{portal.description}</span>
          </Link>
        ))}
        <small>
          Sign-in is required. You can only access the portal assigned to your
          verified centre account.
        </small>
      </div>
    </details>
  );
}
