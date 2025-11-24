'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { PlaybookRouteProvider } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';
import { BudgetMovementsView } from './views/BudgetMovementsViewWrapper';

/**
 * Budget Movements Page - Playbook-Based Routing with Sub-Tabs
 *
 * URL: /{slug}/playbooks/{playbookSlug}/budget/movements
 *
 * Shows budget movement history and transactions
 * Sub-tabs rendered by layout for proper positioning
 */
export default function BudgetMovementsPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'budget-movements',
      mainComponent: <BudgetMovementsView />,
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
