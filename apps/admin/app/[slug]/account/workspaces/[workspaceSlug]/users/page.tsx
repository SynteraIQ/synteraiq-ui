'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import WorkspaceMembersView from '../../views/WorkspaceMembersView';

export default function WorkspaceMembersPage({ params }: { params: Promise<{ slug: string; workspaceSlug: string }> }) {
  const { slug, workspaceSlug } = use(params);

  const views: IQPanelViewType[] = [
    {
      id: 'workspace-members',
      mainComponent: <WorkspaceMembersView accountSlug={slug} workspaceSlug={workspaceSlug} />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}


