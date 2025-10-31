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
  const { playbook, playbookSlug } = usePlaybookFromRoute();

  // Base href for navigation (no query params needed!)
  const baseHref = playbookSlug ? `/${slug}/playbooks/${playbookSlug}` : '';

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  // Use fetched playbook or fallback to CapEx default
  // This prevents "Playbook Required" errors when API is slow or fails
  const effectivePlaybook = playbook || {
    id: 'capex-fallback',
    account_id: '',
    name: 'AI CapEx Assistant',
    code: 'CAPEX',
    slug: 'capex',
    version: '1.0',
    domain: 'finance',
    description: 'Capital Expenditure Management',
    is_custom: false,
    status: 'active',
    manifest: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  // Get colors based on effective playbook
  const effectiveColors = getPlaybookColors(effectivePlaybook.code.toLowerCase());

  // Playbook info for submenu
  const playbookInfo = {
    name: effectivePlaybook.name,
    slug: effectivePlaybook.slug,
    color: effectiveColors.hex,
  };

  // Get submenu tabs based on playbook code
  const submenuTabs = getPlaybookSubMenuTabsV2(effectivePlaybook.code.toLowerCase());

  return (
    <>
      {/* Playbook Submenu Navigation */}
      <PlaybookSubNavWithDropdown
        playbookInfo={playbookInfo}
        tabs={submenuTabs}
        currentPath={pathname}
        onNavigate={handleNavigate}
        baseHref={baseHref}
      />

      {/* Page Content */}
      {children}
    </>
  );
}
