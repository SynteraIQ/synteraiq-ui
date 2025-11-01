'use client';

import { ProjectIQProvider } from '@/src/capex/providers/ProjectIQContext';
import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { ProjectListView } from './views/ProjectListView';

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