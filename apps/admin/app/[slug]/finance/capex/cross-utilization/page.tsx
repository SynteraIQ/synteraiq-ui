/**
 * Cross-Utilization Requests List Page
 * 
 * Main page for viewing and managing cross-utilization requests
 */

'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanelView, PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import { CrossUtilRequestsIQView } from './views/CrossUtilRequestsIQView';
import { CAPEX_SUBMENU_TABS } from '@/src/config/playbook-navigation';
import { useSearchParams, usePathname, useRouter, useParams } from 'next/navigation';

export default function CrossUtilizationPage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');

  return (
    <IQPanelWrapper>
      <IQPanelView>
        <PlaybookSubNav
          playbook={{
            name: 'AI CapEx Assistant',
            slug: 'capex',
            color: colors.hex
          }}
          tabs={CAPEX_SUBMENU_TABS}
          baseHref={prefix + '/finance/capex'}
          currentPath={pathname}
          queryParams={searchParams}
          onNavigate={(path) => router.push(path)}
        />
        <CrossUtilRequestsIQView />
      </IQPanelView>
    </IQPanelWrapper>
  );
}

