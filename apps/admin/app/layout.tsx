import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from 'sonner';
import { AuthProvider } from "../lib/auth-context";
import { QueryProvider } from "../providers/QueryProvider";
import ClientLayoutShell from "./ClientLayoutShell";
import { LightingThemeProvider, Theme } from "./context/LightingThemeContext";
import "./globals.css";
import { ThemeClientWrapper } from "./ThemeClientWrapper";
import { AIPopupProvider } from "@synteraiq/design-system/components/dialog/AIPopup/AIPopupProvider";


const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SynterAIQ - CapEx Management Platform",
  description: "Intelligent CapEx workflow management and approval system",
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', type: 'image/x-icon' }
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <LightingThemeProvider defaultTheme={Theme.LIGHT}>
          <AuthProvider>
            <QueryProvider>
              <ThemeClientWrapper>
                <ClientLayoutShell>
                  <AIPopupProvider>
                    {children}
                  </AIPopupProvider>
                </ClientLayoutShell>
              </ThemeClientWrapper>
            </QueryProvider>
          </AuthProvider>
        </LightingThemeProvider>
        <Toaster position="bottom-center" richColors />
      </body>
    </html >
  );
}
