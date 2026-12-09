import { connection } from "next/server";
import { Suspense } from "react";
import { CentreSignInForm } from "@/components/auth/centre-sign-in-form";

export default function SignInPage() {
  return (
    <Suspense fallback={<p className="centre-sign-in-loading">Loading centre sign-in…</p>}>
      <CentreSignInContent />
    </Suspense>
  );
}

async function CentreSignInContent() {
  await connection();
  const centreSlug = process.env.CENTRE_SLUG?.trim();
  const configured =
    !!centreSlug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(centreSlug);

  return <CentreSignInForm configured={configured} />;
}
