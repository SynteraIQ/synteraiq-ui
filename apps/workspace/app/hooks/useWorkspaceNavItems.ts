'use client';

import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { WORKSPACE_PERMISSIONS } from './useWorkspacePermissions';

export interface NavItem {
  key: string;
  label: string;
  href: string;
  icon?: string;
  permission?: string | string[];
}

export interface NavSection {
  heading?: string;
  items: NavItem[];
}

interface UseWorkspaceNavItemsParams {
  hasPermissions: (perm: string | string[]) => boolean;
}

/**
 * Hook to build navigation items for workspace app
 * Simplified version of admin app's useNavItems
 * Focuses on workspace-scoped features only
 */
export function useWorkspaceNavItems({
  hasPermissions,
}: UseWorkspaceNavItemsParams) {
  const pathname = usePathname();

  // Check if a nav item is active
  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname?.startsWith(href) ?? false;
  };

  // Build navigation sections
  const navSections = useMemo((): NavSection[] => {
    const sections: NavSection[] = [];

    // Core section (always visible)
    sections.push({
      items: [
        {
          key: 'chat',
          label: 'Chat',
          href: '/',
          permission: WORKSPACE_PERMISSIONS['chat.read'],
        },
      ],
    });

    // Knowledge Assistant section
    if (hasPermissions(WORKSPACE_PERMISSIONS['knowledge.read'])) {
      sections.push({
        heading: 'KNOWLEDGE',
        items: [
          {
            key: 'knowledge',
            label: 'Knowledge Assistant',
            href: '/knowledge',
            permission: WORKSPACE_PERMISSIONS['knowledge.read'],
          },
        ],
      });
    }

    // Apps section
    if (hasPermissions(WORKSPACE_PERMISSIONS['apps.read'])) {
      sections.push({
        heading: 'APPS',
        items: [
          {
            key: 'apps',
            label: 'Apps',
            href: '/apps',
            permission: WORKSPACE_PERMISSIONS['apps.read'],
          },
        ],
      });
    }

    // Assistants section (Manage Assistants)
    if (hasPermissions(WORKSPACE_PERMISSIONS['assistants.read'])) {
      sections.push({
        heading: 'ASSISTANTS',
        items: [
          {
            key: 'assistants',
            label: 'Manage Assistants',
            href: '/assistants',
            permission: WORKSPACE_PERMISSIONS['assistants.read'],
          },
        ],
      });
    }

    // Settings section (only for admin/owner)
    if (hasPermissions(WORKSPACE_PERMISSIONS['settings.read'])) {
      sections.push({
        heading: 'SETTINGS',
        items: [
          {
            key: 'settings',
            label: 'Settings',
            href: '/settings',
            permission: WORKSPACE_PERMISSIONS['settings.read'],
          },
        ],
      });
    }

    // Filter items based on permissions
    return sections.map(section => ({
      ...section,
      items: section.items.filter(item => {
        if (!item.permission) return true;
        return hasPermissions(item.permission);
      }),
    })).filter(section => section.items.length > 0);
  }, [hasPermissions]);

  // Flatten all items for easy access
  const allItems = useMemo(
    () => navSections.flatMap(section => section.items),
    [navSections]
  );

  return {
    navSections,
    allItems,
    isActive,
  };
}

