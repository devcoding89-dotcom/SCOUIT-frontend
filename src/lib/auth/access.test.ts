import { describe, expect, it } from "vitest";
import { decideRoleAccess } from "./access";

describe("role dashboard access", () => {
  it("waits for session verification before rendering dashboard content", () => {
    expect(decideRoleAccess("loading", null, "teacher", true)).toEqual({
      kind: "wait",
      message: "Verifying centre access…",
    });
  });

  it("permits unauthenticated preview only when explicitly enabled", () => {
    expect(
      decideRoleAccess("unauthenticated", null, "centre_admin", true),
    ).toEqual({ kind: "render" });
    expect(
      decideRoleAccess("unauthenticated", null, "centre_admin", false),
    ).toEqual({ kind: "redirect", path: "/sign-in" });
  });

  it("redirects an authenticated user to their verified role workspace", () => {
    expect(
      decideRoleAccess("authenticated", "student", "centre_admin", true),
    ).toEqual({ kind: "redirect", path: "/student" });
  });

  it("does not allow a verified role to fall back to preview", () => {
    expect(
      decideRoleAccess("authenticated", "teacher", "student", true),
    ).toEqual({ kind: "redirect", path: "/teacher" });
  });

  it("blocks access while session verification is unavailable", () => {
    expect(decideRoleAccess("error", null, "student", true)).toMatchObject({
      kind: "error",
    });
  });
});
