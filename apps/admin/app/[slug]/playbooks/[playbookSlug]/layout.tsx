'use client';

import React from 'react';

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
  // Note: Playbook data is fetched but not actively used in layout
  // Individual view components render their own PlaybookSubNavWithDropdown
  // The layout provides playbook context via usePlaybookFromRoute hook

  return (
    <>
      {/* Submenu is rendered by individual view components (ProposalsListView, etc.) */}
      {children}
    </>
  );
}
