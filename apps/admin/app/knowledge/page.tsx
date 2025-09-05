'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { KnowledgeListView } from './views/KnowledgeListView';

export default function KnowledgePage() {
  const views: IQPanelViewType[] = [
    {
      id: 'list-knowledge',
      mainComponent: <KnowledgeListView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}