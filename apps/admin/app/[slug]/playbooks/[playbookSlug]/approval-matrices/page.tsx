/**
 * Approval Matrices Page
 * 
 * Configure approval workflows for CapEx proposals based on conditions
 */

'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, type IQPanelViewType } from '@synteraiq/design-system';
import { ApprovalMatricesIQView } from './views/ApprovalMatricesIQView';

export default function ApprovalMatricesPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'list-approval-matrices',
      mainComponent: <ApprovalMatricesIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}

