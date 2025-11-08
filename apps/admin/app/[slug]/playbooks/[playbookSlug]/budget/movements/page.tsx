'use client';

import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { PlaybookRouteProvider } from '@/src/contexts/PlaybookRouteContext';
import { BudgetMovementsView } from './views/BudgetMovementsViewWrapper';

/**
 * Budget Movements Page - Playbook-Based Routing
 *
 * URL: /{slug}/playbooks/{playbookSlug}/budget/movements
 *
 * Shows budget movement history and transactions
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
