"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  dashboardPath,
  parseCentreWorkspace,
  type CentreRole,
} from "@/lib/auth/session";
import { useAuthSession } from "./auth-session-provider";

const roleOptions: { value: CentreRole; label: string }[] = [
  { value: "centre_admin", label: "Centre administrator" },
  { value: "teacher", label: "Teacher" },
  { value: "student", label: "Student" },
  { value: "parent", label: "Parent" },
];

async function responseError(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string"
  ) {
    return body.error;
  }
  return "We could not sign you in. Check your details and try again.";
}

export function CentreSignInForm({
  configured,
}: {
  configured: boolean;
}) {
  const router = useRouter();
  const { setAuthenticated } = useAuthSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleRequired, setRoleRequired] = useState(false);
  const [role, setRole] = useState<CentreRole>("student");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      const challengeResponse = await fetch("/api/auth/challenge", {
        method: "POST",
        cache: "no-store",
      });
      if (!challengeResponse.ok) {
        throw new Error(await responseError(challengeResponse));
      }
      const challengeData: unknown = await challengeResponse.json();
      if (
        typeof challengeData !== "object" ||
        challengeData === null ||
        !("challenge" in challengeData) ||
        typeof challengeData.challenge !== "string"
      ) {
        throw new Error("The sign-in challenge was invalid. Please retry.");
      }

      const loginResponse = await fetch("/api/auth/login", {
        method: "POST",
        cache: "no-store",
        headers: {
          "content-type": "application/json",
          "x-csrf-token": challengeData.challenge,
        },
        body: JSON.stringify({
          email,
          password,
          ...(roleRequired ? { roleKey: role } : {}),
        }),
      });
      if (!loginResponse.ok) {
        if (loginResponse.status === 409) setRoleRequired(true);
        throw new Error(await responseError(loginResponse));
      }

      const loginData: unknown = await loginResponse.json();
      if (
        typeof loginData !== "object" ||
        loginData === null ||
        !("csrfToken" in loginData) ||
        typeof loginData.csrfToken !== "string" ||
        !("workspace" in loginData)
      ) {
        throw new Error("The sign-in response was invalid. Please retry.");
      }
      const workspace = parseCentreWorkspace(loginData.workspace);
      if (!workspace) {
        throw new Error("The centre session was invalid. Please sign in again.");
      }

      setAuthenticated(workspace, loginData.csrfToken);
      router.replace(dashboardPath(workspace.role));
    } catch (caught) {
      setMessage(
        caught instanceof Error
          ? caught.message
          : "We could not sign you in. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="centre-sign-in">
      <section aria-labelledby="centre-sign-in-title" className="centre-sign-in-card">
        <p className="eyebrow">Stoics Educational Institute</p>
        <h1 id="centre-sign-in-title">Centre sign-in</h1>
        <p>
          Sign in through this centre&apos;s page to open the workspace assigned
          to your account.
        </p>
        {!configured ? (
          <p className="centre-sign-in-error" role="alert">
            This centre sign-in page is not configured. Contact the centre
            administrator.
          </p>
        ) : null}
        <form onSubmit={submit}>
          <label htmlFor="centre-sign-in-email">Email address</label>
          <input
            autoComplete="username"
            disabled={!configured || submitting}
            id="centre-sign-in-email"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
          <label htmlFor="centre-sign-in-password">Password</label>
          <input
            autoComplete="current-password"
            disabled={!configured || submitting}
            id="centre-sign-in-password"
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
          {roleRequired ? (
            <>
              <label htmlFor="centre-sign-in-role">Centre role</label>
              <select
                disabled={submitting}
                id="centre-sign-in-role"
                onChange={(event) => setRole(event.target.value as CentreRole)}
                value={role}
              >
                {roleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </>
          ) : null}
          {message ? (
            <p className="centre-sign-in-error" role="alert">
              {message}
            </p>
          ) : null}
          <button disabled={!configured || submitting} type="submit">
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
