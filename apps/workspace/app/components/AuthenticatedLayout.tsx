'use client';

import { usePathname } from 'next/navigation';
import { ChatLayout } from './ChatLayout';

interface AuthenticatedLayoutProps {
  children: React.ReactNode;
}

/**
 * AuthenticatedLayout component
 * Conditionally shows sidebar only on authenticated pages (not on auth pages)
 */
export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const pathname = usePathname();

  // Check if we're on an auth page
  const isAuthPage = pathname?.startsWith('/auth') ?? false;

  // If on auth page, render children without sidebar
  if (isAuthPage) {
    return <>{children}</>;
  }

  // Otherwise, render with ChatLayout (includes sidebar)
  return <ChatLayout>{children}</ChatLayout>;
}

