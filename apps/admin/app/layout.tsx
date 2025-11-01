import { SizeModeProvider } from "@/src/features/shared/size-mode/provider/SizeModeContext";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from 'sonner';
import { AuthProvider } from "@/src/shared/providers/AuthContext";
import { WorkspaceProvider } from "@/src/shared/providers/WorkspaceContext";
import { AzureAuthProvider } from "@/src/shared/providers/AzureAuthProvider";
import { LightingThemeProvider, Theme } from "@/src/shared/providers/LightingThemeContext";
import { ReactQueryContext } from "@/src/shared/providers/ReactQueryContext";
import ClientLayoutShell from "@/src/shared/ui/ClientLayoutShell/ClientLayoutShell";
import { ThemeClientWrapper } from "@/src/shared/ui/ThemeClientWrapper";
import { ErrorBoundary } from "@/src/shared/components/ErrorBoundary";
import SwInstaller from './SwInstaller';

import "./globals.css";

// Import size mode styles, to handle size mode changes
import "@/src/features/shared/size-mode/ui/style.css";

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


