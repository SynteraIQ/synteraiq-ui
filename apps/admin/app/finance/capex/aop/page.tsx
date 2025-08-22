'use client';


import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AOPUploadView } from '@/app/finance/capex/aop/views/AOPUploadView';

export default function AOPIQPage() {

  const views: IQPanelViewType[] = [
    {
      id: 'aop-upload',
      mainComponent: <AOPUploadView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
};