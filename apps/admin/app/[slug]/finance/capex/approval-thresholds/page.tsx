/**
 * Approval Thresholds Page
 * 
 * Configure approval rules for CapEx proposals based on amount ranges
 */

'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, type IQPanelViewType } from '@synteraiq/design-system';
import { ApprovalThresholdsIQView } from './views/ApprovalThresholdsIQView';

export default function ApprovalThresholdsPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'list-approval-thresholds',
      mainComponent: <ApprovalThresholdsIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}

