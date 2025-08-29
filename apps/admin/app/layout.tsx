import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from 'sonner';
import { AuthProvider } from "../lib/auth-context";
import { ReactQueryContext } from "../src/providers/ReactQueryContext";
import ClientLayoutShell from "../src/ui/ClientLayoutShell/ClientLayoutShell";
import { LightingThemeProvider, Theme } from "../src/providers/LightingThemeContext";
import { CompactModeProvider } from "@synteraiq/design-system";
import "./globals.css";
import { ThemeClientWrapper } from "../src/ui/ThemeClientWrapper";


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
        <CompactModeProvider autoDetect={true}>
          <LightingThemeProvider defaultTheme={Theme.LIGHT}>
            <AuthProvider>
              <ReactQueryContext>
                <ThemeClientWrapper>
                  <ClientLayoutShell>
                    {children}
                  </ClientLayoutShell>
                </ThemeClientWrapper>
              </ReactQueryContext>
            </AuthProvider>
          </LightingThemeProvider>
        </CompactModeProvider>
        <Toaster position="bottom-center" richColors />
      </body>
    </html >
  );
}
