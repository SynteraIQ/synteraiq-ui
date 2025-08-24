'use client';

import { ProjectIQProvider } from '@/app/finance/capex/projects/ProjectIQContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { ProjectListView } from '@/app/finance/capex/projects/views/ProjectListView';

export default function AOPIQPage() {

  const views: IQPanelViewType[] = [
    {
      id: 'projects',
      mainComponent: <ProjectListView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <ProjectIQProvider>
        <IQPanel views={views} />
      </ProjectIQProvider>
    </IQPanelWrapper>
  );
};