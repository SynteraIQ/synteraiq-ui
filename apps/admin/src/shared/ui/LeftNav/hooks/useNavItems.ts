import { useMemo } from 'react';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import type { Playbook } from '@/src/types/playbook';
import { useWorkspaceTerminology } from '@/src/shared/hooks/useWorkspaceTerminology';
import { useFeatureFlags } from '@/src/config/feature-flags';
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
  // Get workspace terminology
  const { workspacePlural } = useWorkspaceTerminology();

  // Get feature flags
  const featureFlags = useFeatureFlags();
  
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
   * Account-level navigation items (grouped by sections - Linear style)
   */
  const accountSections = useMemo((): NavSection[] => {
    const allItems = [
      // Core section (no heading) - Insights first (most frequent)
      {
        section: 'core',
        items: [
          {
            key: 'insights',
            moduleId: 'overview',
            label: 'Insights',
            href: `/${slug}/insights`,
          },
        ],
      },
      // Automation section (only show if any feature flags are enabled)
      {
        section: 'automation',
        heading: 'AUTOMATION',
        items: [
          ...(featureFlags.showWorkflows ? [{
            key: 'workflows',
            moduleId: 'workflows',
            label: 'Workflows',
            href: `/${slug}/workflows`,
            perm: PERMISSIONS.WORKFLOW.READ,
          }] : []),
          ...(featureFlags.showRuns ? [{
            key: 'workflow-runs',
            moduleId: 'workflow-runs',
            label: 'Runs',
            href: `/${slug}/runs`,
            perm: PERMISSIONS.WORKFLOW.READ,
          }] : []),
          ...(featureFlags.showApprovals ? [{
            key: 'approvals',
            moduleId: 'approvals',
            label: 'Approvals',
            href: `/${slug}/approvals`,
            perm: PERMISSIONS.WORKFLOW.READ,
          }] : []),
        ],
      },
      // Organization section
      {
        section: 'organization',
        heading: 'ORGANIZATION',
        items: [
          {
            key: 'users',
            moduleId: 'users',
            label: 'Users',
            href: `/${slug}/users`,
            perm: PERMISSIONS.USER.READ,
          },
          ...(featureFlags.showWorkspaces ? [{
            key: 'workspaces',
            moduleId: 'business-units',
            label: workspacePlural,
            href: `/${slug}/workspaces`,
            perm: PERMISSIONS.WORKSPACE.READ,
          }] : []),
          {
            key: 'departments',
            moduleId: 'departments',
            label: 'Departments',
            href: `/${slug}/departments`,
            perm: PERMISSIONS.DEPARTMENT.READ,
          },
          {
            key: 'business-roles',
            moduleId: 'business-roles',
            label: 'Business Roles',
            href: `/${slug}/business-roles`,
            perm: PERMISSIONS.ROLE.READ,
          },
        ],
      },
      // Governance section
      {
        section: 'governance',
        heading: 'GOVERNANCE',
        items: [
          {
            key: 'platform-roles',
            moduleId: 'platform-roles',
            label: 'Platform Roles',
            href: `/${slug}/roles`,
            perm: PERMISSIONS.ROLE.READ,
          },
          {
            key: 'audit',
            moduleId: 'audit',
            label: 'Audit',
            href: `/${slug}/audit`,
          },
          {
            key: 'manage-assistants',
            moduleId: 'manage-assistants',
            label: 'Manage Assistants',
            href: `/${slug}/playbooks`,
            perm: PERMISSIONS.PLAYBOOK.READ,
          },
        ],
      },
      // Integrations section
      {
        section: 'integrations',
        heading: 'INTEGRATIONS',
        items: [
          {
            key: 'integrations',
            moduleId: 'integrations',
            label: 'Integrations',
            href: `/${slug}/integrations`,
            perm: PERMISSIONS.INTEGRATION?.READ || 'integration.read',
          },
        ],
      },
    ];

    // Filter items by permissions and return sections
    return allItems.map(section => ({
      heading: section.heading,
      items: section.items.filter((item: any) => !item.perm || hasPermissions(item.perm))
    })).filter(section => section.items.length > 0);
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
    () =>
      currentWorkspaceSlug
        ? [
            {
              key: 'bu-overview',
              moduleId: 'bu-overview',
              label: 'Overview',
              href: `/${slug}/workspaces/${currentWorkspaceSlug}`,
            },
            {
              key: 'bu-departments',
              moduleId: 'bu-departments',
              label: 'Departments',
              href: `/${slug}/workspaces/${currentWorkspaceSlug}/departments`,
            },
          ]
        : [],
    [slug, currentWorkspaceSlug]
  );

  /**
   * Base href for playbooks (account vs workspace level)
   */
  const baseHref = useMemo(
    () =>
      isAccountLevel
        ? `/${slug}`  // Account level: /{slug}/finance/capex
        : `/${slug}/workspaces/${currentWorkspaceSlug}`,  // OU level: /{slug}/workspaces/{ou}/finance/capex
    [isAccountLevel, slug, currentWorkspaceSlug]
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
              // NEW: Use path-based routing instead of query params
              href: `${baseHref}/playbooks/${playbook.slug}`,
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
              // NEW: Use path-based routing instead of query params
              href: `${baseHref}/playbooks/${playbook.slug}`,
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


