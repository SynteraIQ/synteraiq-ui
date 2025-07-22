import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Beezops - AI-Driven Enterprise Workflows",
  description:
    "Build, deploy, and monitor AI assistants across domains like CapEx, Real Estate, and HR — all from a single, unified platform with enterprise-grade security.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
