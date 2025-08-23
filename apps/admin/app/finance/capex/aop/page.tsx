'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AopIQProvider } from './AopIQContext';
import { AOPUploadView } from './views/AOPUploadView';
import { AopHistoryView } from './views/AopHistoryView';

export default function AOPIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'aop-upload',
      mainComponent: <AOPUploadView />,
    },
    {
      id: 'aop-history',
      mainComponent: <AopHistoryView />,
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