import { useMemo } from 'react';
import type { NavSection } from '../types';

interface UseNavItemsParams {
  slug: string;
  currentWorkspaceSlug: string;
  isAccountLevel: boolean;
  isInsideWorkspace: boolean;
  playbooks: any[];  // Use any to avoid type conflicts with mock data
  playbooksLoading: boolean;
  hasPermissions: (perm: string | string[]) => boolean;
}

/**
 * Hook to build navigation items from data
 * Separates data transformation from rendering
 * Copied from admin app - we'll remove items that aren't needed for workspace app
 */
export function useNavItems({
  slug,
  currentWorkspaceSlug,
  isAccountLevel,
  isInsideWorkspace,
  playbooks,
  playbooksLoading,
  hasPermissions,
}: UseNavItemsParams) {
  // Simplified for workspace app - no feature flags or terminology needed
  const workspacePlural = 'Workspaces';
  
  // Feature flags - simplified for workspace app (all disabled for now, can enable as needed)
  const featureFlags = {
    showWorkflows: false,
    showRuns: false,
    showApprovals: false,
    showWorkspaces: false,
  };
  
  /**
   * Helper to get short nav name (IQ branding for products)
   */
  const getNavName = (fullName: string) => {
    const shortNames: Record<string, string> = {
      'AI CapEx Assistant': 'CapExIQ',
      'AI Field Engineer': 'FieldIQ',
      'AI Governed Knowledge': 'KnowledgeHub',
      'KnowledgeIQ': 'KnowledgeHub',
      'KnowledgeHub': 'KnowledgeHub',
    };
    return shortNames[fullName] || fullName;
  };

  /**
   * Account-level navigation items (flattened - no sections)
   */
  const accountSections = useMemo((): NavSection[] => {
    // Flatten all items into a single list without section headings
    const allItems = [
      // Chat items at the top (like ChatGPT)
      {
        key: 'new-chat',
        moduleId: 'chat',
        label: 'New Chat',
        href: `/`,
      },
      {
        key: 'search-chat',
        moduleId: 'chat',
        label: 'Search Chat',
        href: `/search`,
      },
      // Automation items (only show if feature flags are enabled)
      ...(featureFlags.showWorkflows ? [{
        key: 'workflows',
        moduleId: 'workflows',
        label: 'Workflows',
        href: `/workflows`,
      }] : []),
      ...(featureFlags.showRuns ? [{
        key: 'workflow-runs',
        moduleId: 'workflow-runs',
        label: 'Runs',
        href: `/runs`,
      }] : []),
      ...(featureFlags.showApprovals ? [{
        key: 'approvals',
        moduleId: 'approvals',
        label: 'Approvals',
        href: `/approvals`,
      }] : []),
      // Apps items
      {
        key: 'integrations',
        moduleId: 'integrations',
        label: 'Apps',
        href: `/apps`,
      },
      // Assistants (collapsible menu for playbooks)
      {
        key: 'assistants',
        moduleId: 'assistants',
        label: 'Assistants',
        href: `/assistants`,
        isCollapsible: true,
      },
      // Chats (collapsible menu for conversation history)
      {
        key: 'chats',
        moduleId: 'chat',
        label: 'Chats',
        href: `/chats`,
        isCollapsible: true,
      },
    ];

    // Return as a single section with no heading
    return [{
      heading: undefined,
      items: allItems
    }];
  }, [slug, hasPermissions, workspacePlural, featureFlags]);

  /**
   * Flat account items (for backward compatibility)
   */
  const accountItems = useMemo(
    () => accountSections.flatMap(section => section.items),
    [accountSections]
  );

  /**
   * Workspace/BU management items
   */
  const workspaceManagementItems = useMemo(
    () => [], // No workspace management items in workspace app
    []
  );

  /**
   * Base href for playbooks (account vs workspace level)
   * Workspace app doesn't use slugs, so base href is empty
   */
  const baseHref = useMemo(
    () => '', // No slug in workspace app
    []
  );

  /**
   * Standard product playbooks
   */
  const standardProducts = useMemo(
    () =>
      !playbooksLoading
        ? playbooks
            .filter((pb) => pb.playbook_type === 'standard_product')
            .map((playbook) => ({
              key: isAccountLevel ? `account-${playbook.slug}` : `bu-${playbook.slug}`,
              label: getNavName(playbook.name),
              fullLabel: playbook.name,
              description: playbook.description,
              // Workspace app: simple path-based routing (no slug)
              href: `/playbooks/${playbook.slug}`,
              iconName: playbook.icon,
              playbookSlug: playbook.slug,
              playbook, // Include full playbook object for smart routing
            }))
        : [],
    [playbooks, playbooksLoading, baseHref, isAccountLevel]
  );

  /**
   * Custom playbooks
   */
  const customPlaybooks = useMemo(
    () =>
      !playbooksLoading
        ? playbooks
            .filter((pb) => pb.playbook_type === 'custom')
            .map((playbook) => ({
              key: isAccountLevel ? `account-${playbook.slug}` : `bu-${playbook.slug}`,
              label: getNavName(playbook.name),
              fullLabel: playbook.name,
              description: playbook.description,
              // Workspace app: simple path-based routing (no slug)
              href: `/playbooks/${playbook.slug}`,
              iconName: playbook.icon,
              playbookSlug: playbook.slug,
              playbook, // Include full playbook object for smart routing
            }))
        : [],
    [playbooks, playbooksLoading, baseHref, isAccountLevel]
  );

  return {
    accountItems,
    accountSections, // NEW: Grouped sections for Linear-style navigation
    workspaceManagementItems,
    standardProducts,
    customPlaybooks,
  };
}


