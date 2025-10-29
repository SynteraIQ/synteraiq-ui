'use client';

import React from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { PlaybookSubNavWithDropdown, getPlaybookColors } from '@synteraiq/design-system';
import { getPlaybookSubMenuTabsV2 } from '@/src/config/playbook-navigation-v2';
import { usePlaybookFromRoute } from '@/src/hooks/usePlaybookFromRoute';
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

  // Error state
  if (error || !playbook) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center max-w-md p-6">
          <h3 className="text-lg font-semibold mb-2">Playbook Not Found</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {error?.message || `Could not find playbook: ${playbookSlug}`}
          </p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Playbook info for submenu
  const playbookInfo = {
    name: playbook.name,
    slug: playbook.slug,
    color: colors.primary,
  };

  return (
    <div className="flex flex-col h-full">
      {/* Playbook Submenu */}
      {tabs.length > 0 && (
        <PlaybookSubNavWithDropdown
          playbook={playbookInfo}
          tabs={tabs}
          baseHref={baseHref}
          currentPath={pathname}
          onNavigate={handleNavigate}
        />
      )}

      {/* Page Content */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
