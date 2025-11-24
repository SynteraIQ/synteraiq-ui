'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AopIQProvider } from '@/src/features/playbooks/capex/providers/AopIQContext';
import { AopListView } from './views/AopListView';

/**
 * AOP Management Page
 *
 * Focus: Annual Operating Plan upload and management
 * - Upload AOP files (Excel/CSV)
 * - View upload history
 * - AOP insights and analytics
 *
 * For viewing projects, use /projects page instead
 */
export default function AOPIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'aop-uploads',
      mainComponent: <AopListView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <AopIQProvider>
        <IQPanel views={views} />
      </AopIQProvider>
    </IQPanelWrapper>
  );
};