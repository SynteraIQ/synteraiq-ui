'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { KnowledgeIQLanding } from './views/KnowledgeIQLanding';

export default function KnowledgePage() {
  const views: IQPanelViewType[] = [
    {
      id: 'knowledge-landing',
      mainComponent: <KnowledgeIQLanding />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}