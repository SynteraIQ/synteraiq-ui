/**
 * Cross-Utilization Requests List Page
 * 
 * Main page for viewing and managing cross-utilization requests
 */

'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanelView, PlaybookSubNav } from '@synteraiq/design-system';
import { CrossUtilRequestsIQView } from './views/CrossUtilRequestsIQView';
import { CAPEX_SUBMENU_TABS } from '@/src/config/playbook-navigation';
import { useSearchParams } from 'next/navigation';

export default function CrossUtilizationPage() {
  const searchParams = useSearchParams();

  return (
    <IQPanelWrapper>
      <PlaybookSubNav tabs={CAPEX_SUBMENU_TABS} queryParams={searchParams} />
      <IQPanelView>
        <CrossUtilRequestsIQView />
      </IQPanelView>
    </IQPanelWrapper>
  );
}

