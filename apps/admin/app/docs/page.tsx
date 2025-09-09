'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { DocsListView } from './views/DocsListView';

export default function DocsPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'list-docs',
      mainComponent: <DocsListView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}