import { useMemo } from 'react';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import type { Playbook } from '@/src/types/playbook';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';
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
      // Core section (no heading) - Only AI Insights
      {
        section: 'core',
        items: [
          {
            key: 'overview',
            moduleId: 'overview',
            label: 'AI Insights',
            href: `/${slug}`,
          },
        ],
      },
      // AI Automation section
      {
        section: 'ai-automation',
        heading: 'AI AUTOMATION',
        items: [
          {
            key: 'playbooks',
            moduleId: 'playbooks',
            label: 'Playbooks',
            href: `/${slug}/playbooks`,
            perm: PERMISSIONS.PLAYBOOK.READ,
          },
          {
            key: 'workflows',
            moduleId: 'workflows',
            label: 'Workflows',
            href: `/${slug}/workflows`,
            perm: PERMISSIONS.WORKFLOW.READ,
          },
          {
            key: 'workflow-runs',
            moduleId: 'workflow-runs',
            label: 'Workflow Runs',
            href: `/${slug}/workflows/runs`,
            perm: PERMISSIONS.WORKFLOW.READ,
          },
        ],
      },
      // AI Integrations section
      {
        section: 'ai-integrations',
        heading: 'AI INTEGRATIONS',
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
      // AI Governance section (org structure + governance)
      {
        section: 'ai-governance',
        heading: 'AI GOVERNANCE',
        items: [
          {
            key: 'workspaces',
            moduleId: 'business-units',
            label: workspacePlural,
            href: `/${slug}/workspaces`,
            perm: PERMISSIONS.WORKSPACE.READ,
          },
          {
            key: 'departments',
            moduleId: 'departments',
            label: 'Departments',
            href: `/${slug}/departments`,
            perm: PERMISSIONS.DEPARTMENT.READ,
          },
          {
            key: 'users',
            moduleId: 'users',
            label: 'Users',
            href: `/${slug}/users`,
            perm: PERMISSIONS.USER.READ,
          },
          {
            key: 'roles',
            moduleId: 'roles',
            label: 'Platform Roles',
            href: `/${slug}/roles`,
            perm: PERMISSIONS.ROLE.READ,
          },
          {
            key: 'business-roles',
            moduleId: 'business-roles',
            label: 'Business Roles',
            href: `/${slug}/business-roles`,
            perm: PERMISSIONS.ROLE.READ,
          },
          {
            key: 'role-mappings',
            moduleId: 'role-mappings',
            label: 'Role Assignments',
            href: `/${slug}/role-mappings`,
            perm: PERMISSIONS.ROLE.READ,
          },
          {
            key: 'audit',
            moduleId: 'audit',
            label: 'Audit',
            href: `/${slug}/audit`,
          },
        ],
      },
    ];

    // Filter items by permissions and return sections
    return allItems.map(section => ({
      heading: section.heading,
      items: section.items.filter((item: any) => !item.perm || hasPermissions(item.perm))
    })).filter(section => section.items.length > 0);
  }, [slug, hasPermissions, workspacePlural]);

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
              href: `${baseHref}/${playbook.route_base || playbook.slug}?playbook_id=${playbook.id}&playbook_version=${playbook.version}`,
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
              href: `${baseHref}/${playbook.route_base || playbook.slug}?playbook_id=${playbook.id}&playbook_version=${playbook.version}`,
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


