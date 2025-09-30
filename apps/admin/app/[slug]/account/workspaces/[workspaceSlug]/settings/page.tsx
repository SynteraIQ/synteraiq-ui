'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import WorkspaceSettingsView from '../../views/WorkspaceSettingsView';

export default function WorkspaceSettingsPage({ params }: { params: Promise<{ slug: string; workspaceSlug: string }> }) {
  const { slug, workspaceSlug } = use(params);

  const views: IQPanelViewType[] = [
    {
      id: 'workspace-settings',
      mainComponent: <WorkspaceSettingsView accountSlug={slug} workspaceSlug={workspaceSlug} />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}


