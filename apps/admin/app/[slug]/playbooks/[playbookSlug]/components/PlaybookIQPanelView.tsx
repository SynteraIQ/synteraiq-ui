'use client';

import { IQPanelView, PlaybookSubNavWithDropdown, getPlaybookColors, SubNavTabs, type SubNavTab, useIqPanel } from '@synteraiq/design-system';
import type { SidebarWidthPreset } from '@synteraiq/design-system';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { getPlaybookSubMenuTabsV2 } from '@/src/features/platform/playbooks/config/playbook-navigation-v2';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import type { IQPanelSidebarTab } from '@synteraiq/design-system';

interface PlaybookIQPanelViewProps {
  children: React.ReactNode;
  sidebarTabs?: IQPanelSidebarTab[];
  isSidebarOpenByDefault?: boolean;
  leftSidebarTabs?: IQPanelSidebarTab[];
  isLeftSidebarOpenByDefault?: boolean;
  inputPlaceholder?: string;
  shouldShowSidebarHeader?: boolean;
  shouldShowLeftSidebarHeader?: boolean;
  showChat?: boolean;
  bottomComponent?: React.ReactNode;
  /** Sidebar width preset: 'narrow' (400-500px), 'default' (500-600px), 'wide' (800-1000px) */
  sidebarWidth?: SidebarWidthPreset;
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
  const { hasPermissions } = usePermissions();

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

  // Filter tabs by requiredPermissions — tabs without the field are visible to all.
  const allTabs = getPlaybookSubMenuTabsV2(playbook.code.toLowerCase());
  const tabs = allTabs.filter(tab =>
    !tab.requiredPermissions || tab.requiredPermissions.length === 0 || hasPermissions(tab.requiredPermissions)
  );

  const playbookCodeUpper = playbook.code.toUpperCase();
  const isKnowledgePlaybook =
    playbookCodeUpper === 'KNOWLEDGE' || playbookCodeUpper === 'KNOWLEDGE-IQ';

  // KnowledgeIQ UI lives at /{slug}/knowledge, not under /playbooks/knowledge
  const baseHref = playbookSlug
    ? isKnowledgePlaybook
      ? `/${slug}/knowledge`
      : `/${slug}/playbooks/${playbookSlug}`
    : '';

  const playbookInfo = {
    name: playbook.name,
    slug: playbook.slug,
    color: colors.hex,
  };

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  return (
      <IQPanelView {...panelProps}>
      {/* Horizontal submenu bar - Main playbook navigation */}
      {!isShowingChat && tabs.length > 0 && (
        <PlaybookSubNavWithDropdown
          playbook={playbookInfo}
          tabs={tabs}
          baseHref={baseHref}
          currentPath={pathname}
          onNavigate={handleNavigate}
        />
      )}

      {/* Actual content - IQPanel handles view tabs internally */}
      {children}
    </IQPanelView>
  );
};
