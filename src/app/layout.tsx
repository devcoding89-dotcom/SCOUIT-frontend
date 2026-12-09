import type { Metadata } from "next";
import { AdminPreviewProvider } from "@/components/admin/admin-preview-provider";
import { AuthSessionProvider } from "@/components/auth/auth-session-provider";
import { institution } from "@/content/site-content";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: institution.name,
    template: "%s | Stoics Educational Institute",
  },
  description: institution.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <AuthSessionProvider>
          <AdminPreviewProvider>{children}</AdminPreviewProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
