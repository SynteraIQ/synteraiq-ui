'use client';

import React from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { PlaybookSubNavWithDropdown, getPlaybookColors } from '@synteraiq/design-system';
import { getPlaybookSubMenuTabsV2 } from '@/src/config/playbook-navigation-v2';
import { usePlaybookFromRoute } from '@/src/hooks/usePlaybookFromRoute';
import { usePlaybookMigrationRedirect } from '@/src/hooks/usePlaybookMigrationRedirect';
import { Loader2 } from 'lucide-react';

interface PlaybookLayoutProps {
  children: React.ReactNode;
}

/**
 * Layout for path-based playbook routing
 *
 * URL structure: /{slug}/playbooks/{playbookSlug}/...
 *
 * This layout:
 * - Extracts playbook context from URL path (no query params!)
 * - Fetches real playbook data from API using slug
 * - Renders appropriate submenu based on playbook code
 * - Provides clean, bookmarkable URLs
 */
export default function PlaybookLayout({ children }: PlaybookLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  const slug = params?.slug as string;

  // Handle backward compatibility: redirect old ?playbook_id=<uuid> URLs to new path-based URLs
  const { isRedirecting, redirectError } = usePlaybookMigrationRedirect();

  // Fetch playbook data from API using slug from URL
  const { playbook, playbookSlug, isLoading, error } = usePlaybookFromRoute();

  // Get submenu tabs for this playbook based on its code
  const tabs = playbook ? getPlaybookSubMenuTabsV2(playbook.code) : [];

  // Base href for navigation (no query params needed!)
  const baseHref = playbookSlug ? `/${slug}/playbooks/${playbookSlug}` : '';

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  // Get playbook colors for UI theming
  const colors = playbook
    ? getPlaybookColors(playbook.code.toLowerCase())
    : getPlaybookColors('default');

  // Redirecting from old URL format
  if (isRedirecting) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Redirecting to new URL format...</p>
        </div>
      </div>
    );
  }

  // Redirect error (playbook not found by ID)
  if (redirectError) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6">
        <div className="text-center max-w-md space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-2">
            <Loader2 className="w-8 h-8 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold">Migration Error</h3>
          <p className="text-sm text-muted-foreground">
            {redirectError.message}
          </p>
          <p className="text-xs text-muted-foreground">
            The old playbook URL format is no longer supported. Please navigate using the new playbook menu.
          </p>
          <div className="flex gap-2 justify-center pt-2">
            <button
              onClick={() => router.push(`/${slug}`)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90 transition-colors"
            >
              Go to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading playbook...</p>
        </div>
      </div>
    );
  }

  // Error state - Playbook Required or Not Found
  if (error || !playbook) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6">
        <div className="text-center max-w-md space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-2">
            <Loader2 className="w-8 h-8 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold">Playbook Required</h3>
          <p className="text-sm text-muted-foreground">
            {error?.message || `Could not find playbook: ${playbookSlug}`}
          </p>
          <p className="text-xs text-muted-foreground">
            This page requires a valid playbook context. Please select a playbook from the main navigation.
          </p>
          <div className="flex gap-2 justify-center pt-2">
            <button
              onClick={() => router.push(`/${slug}`)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90 transition-colors"
            >
              Go to Home
            </button>
            <button
              onClick={() => router.back()}
              className="px-4 py-2 border border-border rounded-md text-sm hover:bg-muted transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Playbook info for submenu
  const playbookInfo = {
    name: playbook.name,
    slug: playbook.slug,
    color: colors.hex,
  };

  return (
    <>
      {/* Submenu is rendered by individual view components (ProposalsListView, etc.) */}
      {children}
    </>
  );
}
