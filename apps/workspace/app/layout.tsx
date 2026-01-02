import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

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
      <body className="antialiased">{children}</body>
      <Toaster position="bottom-center" richColors />
    </html>
  );
}

