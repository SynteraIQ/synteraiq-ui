'use client';

import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, SubNavTabs } from '@synteraiq/design-system';
import { PlaybookRouteProvider } from '@/src/contexts/PlaybookRouteContext';
import { BudgetView } from './views/BudgetView';
import { useParams } from 'next/navigation';

/**
 * Budget Page - Playbook-Based Routing with Sub-Tabs
 *
 * URL: /{slug}/playbooks/{playbookSlug}/budget
 *
 * Uses horizontal sub-tabs pattern for Allocations and Movements
 */
export default function BudgetPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string;
  const baseRoute = `/${slug}/playbooks/${playbookSlug}/budget`;

  const views: IQPanelViewType[] = [
    {
      id: 'budget',
      mainComponent: <BudgetView />,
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
