'use client';

import { IQPanelView, PlaybookSubNavWithDropdown, getPlaybookColors } from '@synteraiq/design-system';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { usePlaybookFromRoute } from '@/src/shared/hooks/usePlaybookFromRoute';
import { getPlaybookSubMenuTabsV2 } from '@/src/config/playbook-navigation-v2';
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
export const PlaybookIQPanelView = (props: PlaybookIQPanelViewProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;

  const { playbook, playbookSlug } = usePlaybookFromRoute();

  // If no playbook, render without submenu
  if (!playbook) {
    return <IQPanelView {...props} />;
  }

  const colors = getPlaybookColors(playbook.code.toLowerCase());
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

  return (
    <IQPanelView {...props}>
      {/* Submenu as first child - IQPanelView will position it correctly */}
      {tabs.length > 0 && (
        <PlaybookSubNavWithDropdown
          playbook={playbookInfo}
          tabs={tabs}
          baseHref={baseHref}
          currentPath={pathname}
          onNavigate={handleNavigate}
        />
      )}

      {/* Actual content */}
      {props.children}
    </IQPanelView>
  );
};
