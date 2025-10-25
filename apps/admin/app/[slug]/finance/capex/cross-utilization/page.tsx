/**
 * Cross-Utilization Requests List Page
 * 
 * Main page for viewing and managing cross-utilization requests
 */

'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, type IQPanelViewType } from '@synteraiq/design-system';
import { CrossUtilRequestsIQView } from './views/CrossUtilRequestsIQView';

export default function CrossUtilizationPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'list-cross-util',
      mainComponent: <CrossUtilRequestsIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}

