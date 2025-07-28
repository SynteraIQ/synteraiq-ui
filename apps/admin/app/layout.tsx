import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { ThemeClientWrapper } from "./ThemeClientWrapper";
import ClientLayoutShell from "./ClientLayoutShell";
import { AuthProvider } from "../lib/auth-context";
import FloatingChatWidget from "../components/chat/FloatingChatWidget";
import { LightingThemeProvider, Theme } from "./context/LightingThemeContext";
import { Toaster } from 'sonner';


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
        <ThemeProvider attribute="class" enableSystem={true}>
          <LightingThemeProvider defaultTheme={Theme.LIGHT}>
            <AuthProvider>
              <ThemeClientWrapper>
                <ClientLayoutShell>
                  {children}
                  <FloatingChatWidget />
                </ClientLayoutShell>
              </ThemeClientWrapper>
            </AuthProvider>
          </LightingThemeProvider>
        </ThemeProvider>
        <Toaster position="bottom-center" richColors />
      </body>
    </html >
  );
}
