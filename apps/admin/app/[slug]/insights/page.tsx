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

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
