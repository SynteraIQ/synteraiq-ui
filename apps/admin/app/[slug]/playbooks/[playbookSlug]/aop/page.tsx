'use client';

import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AopIQProvider } from '@/src/capex/providers/AopIQContext';
import { ProjectIQProvider } from '@/src/capex/providers/ProjectIQContext';
import { AopMergedView } from './views/AopMergedView';

export default function AOPIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'aop-projects',
      mainComponent: <AopMergedView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <AopIQProvider>
        <ProjectIQProvider>
          <IQPanel views={views} />
        </ProjectIQProvider>
      </AopIQProvider>
    </IQPanelWrapper>
  );
};