'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { InsightsView } from './views/InsightsView';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';

export default function InsightsPage() {
  const { slug } = useRequiredSlug();

  const views: IQPanelViewType[] = [
    {
      id: 'insights',
      mainComponent: <InsightsView />,
    },
  ];

  const quickActions = [
    {
      id: 'view-all-playbooks',
      label: '📊 View All Playbooks',
      description: 'See insights across all AI assistants',
      onClick: () => console.log('View all playbooks'),
    },
    {
      id: 'custom-reports',
      label: '📈 Custom Reports',
      description: 'Create custom insight reports',
      onClick: () => console.log('Custom reports'),
    },
  ];

  return (
    <IQPanelWrapper quickActions={quickActions}>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
