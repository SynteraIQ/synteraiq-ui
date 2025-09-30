'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import WorkspaceDepartmentsView from '../../views/WorkspaceDepartmentsView';

export default function WorkspaceDepartmentsPage({ params }: { params: Promise<{ slug: string; workspaceSlug: string }> }) {
  const { slug, workspaceSlug } = use(params);

  const views: IQPanelViewType[] = [
    {
      id: 'workspace-departments',
      mainComponent: <WorkspaceDepartmentsView accountSlug={slug} workspaceSlug={workspaceSlug} />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}


