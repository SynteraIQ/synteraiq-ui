'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { PlaybookRouteProvider } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';
import { BudgetView } from './views/BudgetView';

/**
 * Budget Page - Playbook-Based Routing with Sub-Tabs
 *
 * URL: /{slug}/playbooks/{playbookSlug}/budget
 *
 * Sub-tabs rendered by layout for proper positioning
 */
export default function BudgetPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'budget',
      mainComponent: <BudgetView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <PlaybookRouteProvider>
        <IQPanel views={views} />
      </PlaybookRouteProvider>
    </IQPanelWrapper>
  );
}
