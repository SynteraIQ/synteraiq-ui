'use client';

import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, SubNavTabs } from '@synteraiq/design-system';
import { PlaybookRouteProvider } from '@/src/contexts/PlaybookRouteContext';
import { BudgetMovementsView } from './views/BudgetMovementsViewWrapper';
import { useParams } from 'next/navigation';

/**
 * Budget Movements Page - Playbook-Based Routing with Sub-Tabs
 *
 * URL: /{slug}/playbooks/{playbookSlug}/budget/movements
 *
 * Shows budget movement history and transactions
 */
export default function BudgetMovementsPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string;
  const baseRoute = `/${slug}/playbooks/${playbookSlug}/budget`;

  const views: IQPanelViewType[] = [
    {
      id: 'budget-movements',
      mainComponent: <BudgetMovementsView />,
    },
  ];

  const subTabs = [
    { id: 'allocations', label: 'Allocations', route: baseRoute },
    { id: 'movements', label: 'Movements', route: `${baseRoute}/movements` },
  ];

  return (
    <IQPanelWrapper>
      <PlaybookRouteProvider>
        <SubNavTabs tabs={subTabs} baseRoute={baseRoute} />
        <IQPanel views={views} />
      </PlaybookRouteProvider>
    </IQPanelWrapper>
  );
}
