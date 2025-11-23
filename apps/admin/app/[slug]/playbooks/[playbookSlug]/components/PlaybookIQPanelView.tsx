'use client';

import { IQPanelView, PlaybookSubNavWithDropdown, getPlaybookColors, SubNavTabs, type SubNavTab, useIqPanel } from '@synteraiq/design-system';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { getPlaybookSubMenuTabsV2 } from '@/src/features/platform/playbooks/config/playbook-navigation-v2';
import type { IQPanelAction, IQPanelSidebarTab } from '@synteraiq/design-system';

interface PlaybookIQPanelViewProps {
  children: React.ReactNode;
  quickActions?: IQPanelAction[];
  sidebarTabs?: IQPanelSidebarTab[];
  isSidebarOpenByDefault?: boolean;
  leftSidebarTabs?: IQPanelSidebarTab[];
  isLeftSidebarOpenByDefault?: boolean;
  inputPlaceholder?: string;
  shouldShowSidebarHeader?: boolean;
  shouldShowLeftSidebarHeader?: boolean;
  showChat?: boolean;
  bottomComponent?: React.ReactNode;
}

/**
 * Wrapper around IQPanelView that automatically injects the playbook submenu
 * as the first child, ensuring proper positioning and eliminating code duplication.
 */
export const PlaybookIQPanelView = ({ children, ...panelProps }: PlaybookIQPanelViewProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;

  const { isShowingChat } = useIqPanel();

  const { playbook, playbookSlug } = usePlaybookFromRoute();

  // If no playbook, render without submenu
  if (!playbook) {
    return (
      <IQPanelView {...panelProps}>
        {children}
      </IQPanelView>
    );
  }

  const colors = getPlaybookColors(playbook.code.toLowerCase());

  // Show all tabs - READ permissions are public to all authenticated users
  // Action permissions (CREATE/UPDATE/DELETE) are checked within each view
  const tabs = getPlaybookSubMenuTabsV2(playbook.code.toLowerCase());

  const baseHref = playbookSlug ? `/${slug}/playbooks/${playbookSlug}` : '';

  const playbookInfo = {
    name: playbook.name,
    slug: playbook.slug,
    color: colors.hex,
  };

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  // Determine if we should show sub-tabs based on current route
  const showBudgetSubTabs = pathname?.startsWith(`${baseHref}/budget`);

  // Define sub-tabs for Budget section
  const budgetSubTabs: SubNavTab[] = [
    { id: 'allocations', label: 'Allocations', route: `${baseHref}/budget` },
    { id: 'movements', label: 'Movements', route: `${baseHref}/budget/movements` },
  ];

  return (
      <IQPanelView {...panelProps}>
      {/* Horizontal submenu bar */}
      {!isShowingChat && tabs.length > 0 && (
        <PlaybookSubNavWithDropdown
          playbook={playbookInfo}
          tabs={tabs}
          baseHref={baseHref}
          currentPath={pathname}
          onNavigate={handleNavigate}
        />
      )}

      {/* Sub-navigation tabs (e.g., Budget → Allocations/Movements) */}
      {!isShowingChat && showBudgetSubTabs && (
        <SubNavTabs
          tabs={budgetSubTabs}
          baseRoute={`${baseHref}/budget`}
          currentPath={pathname}
          onNavigate={handleNavigate}
        />
      )}

      {/* Actual content */}
      {children}
    </IQPanelView>
  );
};
