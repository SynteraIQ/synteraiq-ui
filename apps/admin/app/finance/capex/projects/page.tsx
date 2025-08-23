'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { ProjectsIQProvider } from './ProjectsIQContext';
import { ProjectsListView } from './views/ProjectsListView';

export default function ProjectsIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'list-projects',
      mainComponent: <ProjectsListView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <ProjectsIQProvider>
        <IQPanel views={views} />
      </ProjectsIQProvider>
    </IQPanelWrapper>
  );
};