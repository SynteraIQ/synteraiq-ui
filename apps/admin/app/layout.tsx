import { SizeModeProvider } from "@/src/features/platform/common/providers/SizeModeContext";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from 'sonner';
import { AuthProvider } from "@/src/features/platform/auth/providers/AuthContext";
import { WorkspaceProvider } from "@/src/features/platform/workspace/providers/WorkspaceContext";
import { AzureAuthProvider } from "@/src/features/platform/integrations/AzureAuthProvider";
import { LightingThemeProvider, Theme } from "@/src/features/platform/common/providers/LightingThemeContext";
import { ReactQueryContext } from "@/src/features/platform/common/providers/ReactQueryContext";
import ClientLayoutShell from "@/src/features/platform/common/ui/ClientLayoutShell/ClientLayoutShell";
import { ThemeClientWrapper } from "@/src/features/platform/common/ui/ThemeClientWrapper";
import { ErrorBoundary } from "@/src/features/platform/common/ui/ErrorBoundary";
import SwInstaller from './SwInstaller';
import Script from "next/script";

import "./globals.css";

// Import size mode styles, to handle size mode changes
import "@/src/features/platform/common/ui/SizeMode/style.css";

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
      <head>
        <meta name="apple-mobile-web-app-title" content="Synteraiq" />
        <link rel="manifest" href="/manifest.json" />
        <Script src="/runtime-config.js" strategy="beforeInteractive" />
      </head>
      <body className={inter.className}>

        <LightingThemeProvider defaultTheme={Theme.LIGHT}>
          <ReactQueryContext>
          <AzureAuthProvider>

            <AuthProvider>
              <WorkspaceProvider>
                <ThemeClientWrapper>
                  <SizeModeProvider defaultMode="medium">
                    <ErrorBoundary>
                      <SwInstaller />
                      <ClientLayoutShell>
                        {children}
                      </ClientLayoutShell>
                    </ErrorBoundary>
                  </SizeModeProvider>
                </ThemeClientWrapper>
              </WorkspaceProvider>
            </AuthProvider>
            </AzureAuthProvider>
          </ReactQueryContext>
        </LightingThemeProvider>
        <Toaster position="bottom-center" richColors />
      </body>
    </html >
  );
}


