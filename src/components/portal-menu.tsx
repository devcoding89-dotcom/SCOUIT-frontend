"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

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
        <p>Centre access</p>
        <Link href="/sign-in">Sign in to this centre</Link>
        <p>Workspace previews</p>
        <Link href="/admin">Admin portal</Link>
        <Link href="/teacher">Teacher portal</Link>
        <Link href="/student">Student portal</Link>
        <small>
          Preview workspaces contain sample data; sign-in verifies your centre
          membership and role.
        </small>
      </div>
    </details>
  );
}
