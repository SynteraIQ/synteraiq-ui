"use client";
import { usePathname } from "next/navigation";
import { TopBar } from "./components/TopBar";
import { OrgAssistantProvider } from "./context/OrgAssistantContext";

export default function ClientLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const showTopBar = !pathname.startsWith("/auth/");
  return (
    <OrgAssistantProvider>
      {showTopBar && <TopBar />}
      {children}
    </OrgAssistantProvider>
  );
} 