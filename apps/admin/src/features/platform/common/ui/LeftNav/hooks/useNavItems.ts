import { useMemo } from 'react';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import type { Playbook } from '@/src/features/platform/playbooks/model/playbook';
import { useWorkspaceTerminology } from '@/src/features/platform/workspace/hooks/useWorkspaceTerminology';
import { useFeatureFlags } from '@/src/features/platform/common/config/feature-flags';
import type { BaseNavItem, NavSection } from '../types';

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
   * Overview: when CapEx assistant exists, links to Budget; otherwise to account home.
   */
  const hasCapexPlaybook = useMemo(
    () => !playbooksLoading && playbooks?.some((pb: any) => pb.slug === 'capex'),
    [playbooks, playbooksLoading]
  );
  const overviewHref = hasCapexPlaybook ? `/${slug}/playbooks/capex/projects` : `/${slug}`;

  const accountSections = useMemo((): NavSection[] => {
    const allItems: { section: string; heading?: string; items: BaseNavItem[] }[] = [
      // Core section (no heading) - Overview first, then Insights when enabled
      {
        section: 'core',
        items: [
          {
            key: 'overview',
            moduleId: 'overview',
            label: 'Overview',
            href: overviewHref,
          },
          ...(featureFlags.showInsights
            ? [{
                key: 'insights',
                moduleId: 'insights',
                label: 'Insights',
                href: `/${slug}/insights`,
              }]
            : []),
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
          }] : []),
          ...(featureFlags.showRuns ? [{
            key: 'workflow-runs',
            moduleId: 'workflow-runs',
            label: 'Runs',
            href: `/${slug}/runs`,
          }] : []),
          ...(featureFlags.showApprovals ? [{
            key: 'approvals',
            moduleId: 'approvals',
            label: 'Approvals',
            href: `/${slug}/approvals`,
          }] : []),
        ],
      },
      // Organization section (gated by resource ADMIN permissions; READ is public to all users)
      {
        section: 'organization',
        heading: 'ORGANIZATION',
        items: [
          {
            key: 'users',
            moduleId: 'users',
            label: 'Users',
            href: `/${slug}/users`,
            permission: PERMISSIONS.USER.ADMIN,
          },
          ...(featureFlags.showWorkspaces ? [{
            key: 'workspaces',
            moduleId: 'business-units',
            label: workspacePlural,
            href: `/${slug}/workspaces`,
            permission: PERMISSIONS.WORKSPACE.ADMIN,
          }] : []),
          {
            key: 'departments',
            moduleId: 'departments',
            label: 'Departments',
            href: `/${slug}/departments`,
            permission: PERMISSIONS.DEPARTMENT.ADMIN,
          },
          {
            key: 'business-roles',
            moduleId: 'business-roles',
            label: 'Business Roles',
            href: `/${slug}/business-roles`,
            permission: PERMISSIONS.BUSINESS_ROLE.CREATE,
          },
        ],
      },
      // Governance section (gated by resource ADMIN permissions; READ is public to all users)
      {
        section: 'governance',
        heading: 'GOVERNANCE',
        items: [
          {
            key: 'platform-roles',
            moduleId: 'platform-roles',
            label: 'Platform Roles',
            href: `/${slug}/roles`,
            permission: PERMISSIONS.ROLE.ADMIN,
          },
          {
            key: 'audit',
            moduleId: 'audit',
            label: 'Audit',
            href: `/${slug}/audit`,
            permission: PERMISSIONS.AUDIT.ADMIN,
          },
          {
            key: 'version-history',
            moduleId: 'version-history',
            label: 'Version History',
            href: `/${slug}/version-history`,
            permission: PERMISSIONS.AUDIT.ADMIN,
          },
          {
            key: 'manage-assistants',
            moduleId: 'manage-assistants',
            label: 'Manage Assistants',
            href: `/${slug}/playbooks`,
            permission: PERMISSIONS.PLAYBOOK.ADMIN,
          },
        ],
      },
      // Integrations section - hidden until fully implemented
      ...(featureFlags.showIntegrations
        ? [{
            section: 'integrations',
            heading: 'INTEGRATIONS',
            items: [
              {
                key: 'integrations',
                moduleId: 'integrations',
                label: 'Integrations',
                href: `/${slug}/integrations`,
              },
            ],
          }]
        : []),
      // Help section – hidden until fully implemented
      ...(featureFlags.showHelp
        ? [{
            section: 'help',
            heading: 'HELP',
            items: [
              {
                key: 'documentation',
                moduleId: 'documentation',
                label: 'Documentation',
                href: '/docs',
              },
            ],
          }]
        : []),
    ];

    // Filter nav items by permission — items without a `permission` field are visible to all.
    // Account admins and system admins bypass item-level checks (system.admin is already
    // handled as a wildcard inside hasRequiredPermissions).
    // Sections with zero visible items are auto-hidden.
    const isAccountAdmin = hasPermissions(PERMISSIONS.ACCOUNT.ADMIN);
    return allItems.map(section => ({
      heading: section.heading,
      items: section.items.filter(item => {
        if (!item.permission) return true;
        if (isAccountAdmin) return true;
        return hasPermissions(item.permission);
      }),
    })).filter(section => section.items.length > 0);
  }, [slug, hasPermissions, workspacePlural, featureFlags, overviewHref]);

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
            .filter(
              (pb) =>
                pb.slug !== 'knowledge' || featureFlags.showKnowledgeAssistant
            )
            .map((playbook) => {
              // CapEx assistant: land on Projects instead of playbook root
              // KnowledgeIQ: app lives under /knowledge, not under /playbooks/knowledge
              const basePath = `${baseHref}/playbooks/${playbook.slug}`;
              const href =
                playbook.slug === 'capex'
                  ? `${basePath}/projects`
                  : playbook.slug === 'knowledge'
                    ? `${baseHref}/knowledge`
                    : basePath;
              return {
                key: isAccountLevel ? `account-${playbook.slug}` : `bu-${playbook.slug}`,
                label: getNavName(playbook.name),
                fullLabel: playbook.name,
                description: playbook.description,
                href,
                iconName: playbook.icon,
                playbookSlug: playbook.slug,
                playbook,
              };
            })
        : [],
    [playbooks, playbooksLoading, baseHref, isAccountLevel, featureFlags.showKnowledgeAssistant]
  );

  /**
   * Custom playbooks
   */
  const customPlaybooks = useMemo(
    () =>
      !playbooksLoading
        ? playbooks
            .filter((pb) => pb.playbook_type === 'custom')
            .filter(
              (pb) =>
                pb.slug !== 'knowledge' || featureFlags.showKnowledgeAssistant
            )
            .map((playbook) => {
              const basePath = `${baseHref}/playbooks/${playbook.slug}`;
              const href =
                playbook.slug === 'capex'
                  ? `${basePath}/projects`
                  : playbook.slug === 'knowledge'
                    ? `${baseHref}/knowledge`
                    : basePath;
              return {
                key: isAccountLevel ? `account-${playbook.slug}` : `bu-${playbook.slug}`,
                label: getNavName(playbook.name),
                fullLabel: playbook.name,
                description: playbook.description,
                href,
                iconName: playbook.icon,
                playbookSlug: playbook.slug,
                playbook,
              };
            })
        : [],
    [playbooks, playbooksLoading, baseHref, isAccountLevel, featureFlags.showKnowledgeAssistant]
  );

  return {
    accountItems,
    accountSections, // NEW: Grouped sections for Linear-style navigation
    workspaceManagementItems,
    standardProducts,
    customPlaybooks,
  };
}


