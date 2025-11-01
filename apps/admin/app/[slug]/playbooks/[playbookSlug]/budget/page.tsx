'use client';

import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { PlaybookRouteProvider } from '@/src/contexts/PlaybookRouteContext';
import { BudgetView } from './views/BudgetView';

/**
 * Budget Page - Playbook-Based Routing
 *
 * URL: /{slug}/playbooks/{playbookSlug}/budget
 *
 * This page uses the playbook-based routing architecture:
 * - Playbook context from URL path
 * - Uses PlaybookRouteProvider for shared playbook data
 * - Tabs for Allocations and Movements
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
