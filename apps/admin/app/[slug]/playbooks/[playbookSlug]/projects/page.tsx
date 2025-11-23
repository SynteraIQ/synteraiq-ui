'use client';

import { ProjectIQProvider } from '@/src/features/playbooks/capex/providers/ProjectIQContext';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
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