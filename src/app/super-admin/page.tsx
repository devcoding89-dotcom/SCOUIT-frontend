"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useAuthSession } from "@/components/auth/auth-session-provider";
import { AdminEmptyState, AdminPageHeader } from "@/components/admin/admin-ui";

interface CentreRow {
  id: string;
  name: string;
  slug: string;
  status: string;
  login_origin: string | null;
}

export default function SuperAdminPage() {
  const { status, getCsrfToken } = useAuthSession();
  const [centres, setCentres] = useState<CentreRow[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loginOrigin, setLoginOrigin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    const csrf = getCsrfToken();
    if (status !== "authenticated" || !csrf) return;
    let cancelled = false;

    void fetch("/api/super-admin/centres", {
      method: "GET",
      cache: "no-store",
      headers: { "x-csrf-token": csrf },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Platform Super Admin access required.");
        return (await res.json()) as { centres?: CentreRow[] };
      })
      .then((data) => {
        if (!cancelled) setCentres(data.centres ?? []);
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Could not load centres.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [getCsrfToken, reloadNonce, status]);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    const csrf = getCsrfToken();
    if (!csrf) return;
    setError(null);
    const response = await fetch("/api/super-admin/centres", {
      method: "POST",
      cache: "no-store",
      headers: {
        "content-type": "application/json",
        "x-csrf-token": csrf,
      },
      body: JSON.stringify({
        name,
        slug,
        status: "active",
        loginOrigin: loginOrigin.trim() || undefined,
      }),
    });
    if (!response.ok) {
      setError("Could not create centre.");
      return;
    }
    setName("");
    setSlug("");
    setLoginOrigin("");
    setReloadNonce((n) => n + 1);
  }

  return (
    <main className="admin-page" id="main-content">
      <AdminPageHeader
        eyebrow="Platform control plane"
        title="Platform Super Admin — Centres"
        description="Onboard, activate, or suspend centres across the 100-centre platform without mixing centre roles."
      />

      {error ? (
        <p className="role-access-message" role="alert">
          {error}
        </p>
      ) : null}

      {status !== "authenticated" ? (
        <AdminEmptyState
          title="Platform Super Admin authentication required"
          description="Sign in with a platform-scoped Super Admin session to manage centres."
        />
      ) : (
        <>
          <form className="enquiry-form" onSubmit={handleCreate}>
            <label>
              Centre name
              <input
                onChange={(e) => setName(e.target.value)}
                required
                type="text"
                value={name}
              />
            </label>
            <label>
              Centre slug
              <input
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. stoics"
                required
                type="text"
                value={slug}
              />
            </label>
            <label>
              Login origin (HTTPS URL)
              <input
                onChange={(e) => setLoginOrigin(e.target.value)}
                placeholder="https://stoics.vercel.app"
                type="url"
                value={loginOrigin}
              />
            </label>
            <button className="admin-button" type="submit">
              Add centre
            </button>
          </form>

          <div className="admin-table-frame">
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Centre</th>
                    <th scope="col">Slug</th>
                    <th scope="col">Status</th>
                    <th scope="col">Login origin</th>
                  </tr>
                </thead>
                <tbody>
                  {centres.map((centre) => (
                    <tr key={centre.id}>
                      <td>{centre.name}</td>
                      <td>{centre.slug}</td>
                      <td>{centre.status}</td>
                      <td>{centre.login_origin ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
