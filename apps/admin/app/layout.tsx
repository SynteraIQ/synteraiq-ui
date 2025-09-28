import { SizeModeProvider } from "@/src/features/size-mode/provider/SizeModeContext";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from 'sonner';
import { AuthProvider } from "@/src/providers/AuthContext";
<<<<<<< HEAD
import { WorkspaceProvider } from "@/src/providers/WorkspaceContext";
=======
import { AzureAuthProvider } from "@/src/providers/AzureAuthProvider";
>>>>>>> fd80d6b (feat: implemented ths sso with azure)
import { LightingThemeProvider, Theme } from "../src/providers/LightingThemeContext";
import { ReactQueryContext } from "../src/providers/ReactQueryContext";
import ClientLayoutShell from "../src/ui/ClientLayoutShell/ClientLayoutShell";
import { ThemeClientWrapper } from "../src/ui/ThemeClientWrapper";
import { ErrorBoundary } from "@/src/components/ErrorBoundary";
import SwInstaller from './SwInstaller';

import "./globals.css";

// Import size mode styles, to handle size mode changes
import "../src/features/size-mode/ui/style.css";
import { AzureAuthProvider } from "@/src/providers/AzureAuthProvider";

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


