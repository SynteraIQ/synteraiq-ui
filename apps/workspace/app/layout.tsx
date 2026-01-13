import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { OAuthCallbackHandler } from "./components/OAuthCallbackHandler";
import { AuthenticatedLayout } from "./components/AuthenticatedLayout";
import Script from "next/script";

export const metadata: Metadata = {
  title: "SynteraIQ Workspace",
  description: "ChatGPT-style workspace app",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Script src="/runtime-config.js" strategy="beforeInteractive" />
        <OAuthCallbackHandler />
        <AuthenticatedLayout>
          {children}
        </AuthenticatedLayout>
        <Toaster position="bottom-center" richColors />
      </body>
    </html>
  );
}

