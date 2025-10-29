'use client';

import React from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { PlaybookSubNavWithDropdown } from '@synteraiq/design-system';
import { getPlaybookSubMenuTabsV2 } from '@/src/config/playbook-navigation-v2';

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
 * - Renders appropriate submenu based on playbook
 * - Provides clean, bookmarkable URLs
 */
export default function PlaybookLayout({ children }: PlaybookLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string;

  // Map playbook slug to playbook code for submenu lookup
  // TODO: In PR3, we'll fetch actual playbook data from API
  // For now, simple mapping from slug to code
  const playbookCode = getPlaybookCodeFromSlug(playbookSlug);

  // Get submenu tabs for this playbook
  const tabs = getPlaybookSubMenuTabsV2(playbookCode);

  // Base href for navigation (no query params needed!)
  const baseHref = `/${slug}/playbooks/${playbookSlug}`;

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  // Temporary playbook info (will be replaced with real data in PR3)
  const playbookInfo = getPlaybookInfo(playbookSlug);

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

/**
 * Temporary helper: Map slug to playbook code
 * Will be replaced with API lookup in PR3
 */
function getPlaybookCodeFromSlug(slug: string): string {
  // Handle both simple slugs and multi-instance slugs
  // e.g., 'capex' -> 'CAPEX', 'capex-general' -> 'CAPEX'
  if (slug.startsWith('capex')) return 'CAPEX';
  if (slug.startsWith('field')) return 'FIELD';
  if (slug.startsWith('knowledge')) return 'KNOWLEDGE';
  return slug.toUpperCase();
}

/**
 * Temporary helper: Get playbook display info
 * Will be replaced with API data in PR3
 */
function getPlaybookInfo(slug: string) {
  // Simple mapping for now
  const code = getPlaybookCodeFromSlug(slug);

  const playbookMap: Record<string, { name: string; color: string }> = {
    'CAPEX': { name: 'CapExIQ', color: '#8b5cf6' },
    'FIELD': { name: 'FieldIQ', color: '#3b82f6' },
    'KNOWLEDGE': { name: 'KnowledgeIQ', color: '#10b981' },
  };

  const info = playbookMap[code] || { name: code, color: '#6b7280' };

  return {
    name: info.name,
    slug: slug,
    color: info.color,
  };
}
