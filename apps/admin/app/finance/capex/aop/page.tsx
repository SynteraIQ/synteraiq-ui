'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AopIQProvider } from '@/src/providers/AopIQContext';
import { AopListView } from './views/AopListView';

export default function AOPIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'list-aop',
      mainComponent: <AopListView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <AopIQProvider>
        <IQPanel views={views} />
      </AopIQProvider>
    </IQPanelWrapper>
  );
};