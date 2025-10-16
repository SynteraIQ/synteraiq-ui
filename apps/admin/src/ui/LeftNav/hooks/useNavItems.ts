import { useMemo } from 'react';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import type { Playbook } from '@/src/types/playbook';

interface UseNavItemsParams {
  slug: string;
  currentWorkspaceSlug: string;
  isAccountLevel: boolean;
  isInsideWorkspace: boolean;
  playbooks: Playbook[];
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
   * Account-level navigation items
   */
  const accountItems = useMemo(
    () =>
      [
        {
          key: 'overview',
          moduleId: 'overview',
          label: 'Overview',
          href: `/${slug}/account`,
        },
        {
          key: 'workspaces',
          moduleId: 'business-units',
          label: 'Business Units',
          href: `/${slug}/account/workspaces`,
          perm: PERMISSIONS.WORKSPACE.READ,
        },
        {
          key: 'users',
          moduleId: 'users',
          label: 'Users',
          href: `/${slug}/account/users`,
          perm: PERMISSIONS.USER.READ,
        },
        {
          key: 'roles',
          moduleId: 'roles',
          label: 'Roles',
          href: `/${slug}/account/roles`,
          perm: PERMISSIONS.ROLE.READ,
        },
      ].filter((item) => !item.perm || hasPermissions(item.perm)),
    [slug, hasPermissions]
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
              href: `/${slug}/account/workspaces/${currentWorkspaceSlug}`,
            },
            {
              key: 'bu-departments',
              moduleId: 'bu-departments',
              label: 'Departments',
              href: `/${slug}/account/workspaces/${currentWorkspaceSlug}/departments`,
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
        ? `/${slug}/playbooks`
        : `/${slug}/account/workspaces/${currentWorkspaceSlug}`,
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
              href: `${baseHref}/${playbook.route_base || playbook.slug}`,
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
              href: `${baseHref}/${playbook.route_base || playbook.slug}`,
              iconName: playbook.icon,
              playbookSlug: playbook.slug,
              playbook, // Include full playbook object for smart routing
            }))
        : [],
    [playbooks, playbooksLoading, baseHref, isAccountLevel]
  );

  return {
    accountItems,
    workspaceManagementItems,
    standardProducts,
    customPlaybooks,
  };
}

