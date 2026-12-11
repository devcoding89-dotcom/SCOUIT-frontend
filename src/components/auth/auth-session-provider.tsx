"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  parseCentreWorkspace,
  type CentreWorkspace,
} from "@/lib/auth/session";

interface AuthSessionContextValue {
  status: "loading" | "unauthenticated" | "authenticated" | "error";
  workspace: CentreWorkspace | null;
  error: string | null;
  setAuthenticated: (workspace: CentreWorkspace, csrfToken: string) => void;
  getCsrfToken: () => string | null;
  logout: () => Promise<void>;
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

function isCsrfResponse(value: unknown): value is { csrfToken: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "csrfToken" in value &&
    typeof value.csrfToken === "string" &&
    /^[A-Za-z0-9_-]{43}$/.test(value.csrfToken)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function responseError(
  response: Response,
  fallback: string,
): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  return isRecord(body) && typeof body.error === "string"
    ? body.error
    : fallback;
}

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] =
    useState<AuthSessionContextValue["status"]>("loading");
  const [workspace, setWorkspace] = useState<CentreWorkspace | null>(null);
  const [error, setError] = useState<string | null>(null);
  const csrfToken = useRef<string | null>(null);
  const requestGeneration = useRef(0);

  useEffect(() => {
    const generation = ++requestGeneration.current;
    async function bootstrapSession() {
      try {
        const csrfResponse = await fetch("/api/auth/csrf", {
          method: "POST",
          cache: "no-store",
        });
        if (generation !== requestGeneration.current) return;
        if (csrfResponse.status === 401) {
          setWorkspace(null);
          csrfToken.current = null;
          setStatus("unauthenticated");
          return;
        }
        if (!csrfResponse.ok) {
          throw new Error(await responseError(
            csrfResponse,
            csrfResponse.status >= 500
              ? "Centre authentication is temporarily unavailable."
              : "Could not verify the centre session.",
          ));
        }
        const csrfData: unknown = await csrfResponse.json();
        if (!isCsrfResponse(csrfData)) {
          throw new Error("Session bootstrap returned an invalid CSRF token.");
        }

        const sessionResponse = await fetch("/api/auth/session", {
          method: "POST",
          cache: "no-store",
          headers: { "x-csrf-token": csrfData.csrfToken },
        });
        if (generation !== requestGeneration.current) return;
        if (sessionResponse.status === 401) {
          setWorkspace(null);
          csrfToken.current = null;
          setStatus("unauthenticated");
          return;
        }
        if (!sessionResponse.ok) {
          throw new Error(await responseError(
            sessionResponse,
            sessionResponse.status >= 500
              ? "Centre authentication is temporarily unavailable."
              : "Could not verify the centre session.",
          ));
        }
        const sessionData: unknown = await sessionResponse.json();
        if (generation !== requestGeneration.current) return;
        if (
          !isRecord(sessionData) ||
          sessionData.authenticated !== true
        ) {
          setWorkspace(null);
          csrfToken.current = null;
          setStatus("unauthenticated");
          return;
        }
        const nextWorkspace = parseCentreWorkspace(sessionData.workspace);
        if (!nextWorkspace) {
          throw new Error(
            "Session bootstrap returned an invalid centre workspace.",
          );
        }
        csrfToken.current = csrfData.csrfToken;
        setWorkspace(nextWorkspace);
        setStatus("authenticated");
      } catch (caught) {
        if (generation !== requestGeneration.current) return;
        setWorkspace(null);
        csrfToken.current = null;
        setError(
          caught instanceof Error
            ? caught.message
            : "Unable to load the centre session.",
        );
        setStatus("error");
      }
    }
    void bootstrapSession();
  }, []);

  const setAuthenticated = useCallback(
    (nextWorkspace: CentreWorkspace, token: string) => {
      requestGeneration.current += 1;
      csrfToken.current = token;
      setWorkspace(nextWorkspace);
      setError(null);
      setStatus("authenticated");
    },
    [],
  );

  const logout = useCallback(async () => {
    if (!csrfToken.current) {
      throw new Error("Session security token is unavailable. Reload and retry.");
    }
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      cache: "no-store",
      headers: { "x-csrf-token": csrfToken.current },
    });
    if (!response.ok) {
      throw new Error("Could not sign out. Please try again.");
    }
    requestGeneration.current += 1;
    csrfToken.current = null;
    setWorkspace(null);
    setError(null);
    setStatus("unauthenticated");
  }, []);

  const getCsrfToken = useCallback(() => csrfToken.current, []);

  const value = useMemo(
    () => ({
      status,
      workspace,
      error,
      setAuthenticated,
      getCsrfToken,
      logout,
    }),
    [error, getCsrfToken, logout, setAuthenticated, status, workspace],
  );

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession(): AuthSessionContextValue {
  const value = useContext(AuthSessionContext);
  if (!value) {
    throw new Error("useAuthSession must be used inside AuthSessionProvider.");
  }
  return value;
}

export function AuthSessionBadge() {
  const router = useRouter();
  const { status, workspace, logout } = useAuthSession();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  if (status === "loading") {
    return (
      <>
        <span aria-hidden="true" />
        Checking session…
      </>
    );
  }
  if (status === "error") {
    return (
      <>
        <span aria-hidden="true" />
        Session unavailable
      </>
    );
  }
  if (status !== "authenticated" || !workspace) {
    return (
      <>
        <span aria-hidden="true" />
        Not signed in
      </>
    );
  }

  const roleLabel = workspace.role.replace("_", " ");
  return (
    <>
      <span aria-hidden="true" />
      <span className="auth-session-text">
        {workspace.centre.name} · {roleLabel}
        {workspace.profile.displayName
          ? ` · ${workspace.profile.displayName}`
          : ""}
      </span>
      <button
        disabled={signingOut}
        onClick={async () => {
          setLogoutError(null);
          setSigningOut(true);
          try {
            await logout();
            router.replace("/sign-in");
          } catch (caught) {
            setLogoutError(
              caught instanceof Error ? caught.message : "Could not sign out.",
            );
          } finally {
            setSigningOut(false);
          }
        }}
        type="button"
      >
        {signingOut ? "Signing out…" : "Sign out"}
      </button>
      {logoutError ? <small role="alert">{logoutError}</small> : null}
    </>
  );
}
