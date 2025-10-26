/**
 * Approval Chains Page
 * 
 * Manage reusable approval sequences (chains) that can be applied to matrices
 */

'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, type IQPanelViewType } from '@synteraiq/design-system';
import { ApprovalChainsIQView } from './views/ApprovalChainsIQView';

export default function ApprovalChainsPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'list-approval-chains',
      mainComponent: <ApprovalChainsIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}

