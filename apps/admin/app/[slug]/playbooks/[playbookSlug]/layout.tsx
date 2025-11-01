'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { usePlaybookFromRoute } from '@/src/shared/hooks/usePlaybookFromRoute';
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
 * - Provides clean, bookmarkable URLs
 * - Submenu is rendered by PlaybookIQPanelView wrapper component
 */
export default function PlaybookLayout({ children }: PlaybookLayoutProps) {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;

  // Fetch playbook data from API using slug from URL
  // Uses placeholderData to prevent flash during navigation
  const { playbook, playbookSlug, isLoading, error } = usePlaybookFromRoute();

  // Loading state - show only on initial load, not during navigation
  if (isLoading && !playbook) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading playbook...</p>
        </div>
      </div>
    );
  }

  // Error state - show proper error, don't hide with fallback
  if (error || !playbook) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6">
        <div className="text-center max-w-md space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-2">
            <Loader2 className="w-8 h-8 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold">Playbook Not Found</h3>
          <p className="text-sm text-muted-foreground">
            {error?.message || `Could not find playbook: ${playbookSlug}`}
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

  // Submenu is now rendered by PlaybookIQPanelView wrapper component
  // This ensures proper positioning as first child of IQPanelView
  return <>{children}</>;
}
