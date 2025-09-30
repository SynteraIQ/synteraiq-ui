"use client";

import WorkspaceLandingView from '../views/WorkspaceLandingView';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { use } from 'react';

export default function WorkspacePage({ params }: { params: Promise<{ slug: string; workspaceSlug: string }> }) {
  const { slug, workspaceSlug } = use(params);

  const views: IQPanelViewType[] = [
    {
      id: 'workspace-landing',
      mainComponent: <WorkspaceLandingView accountSlug={slug} workspaceSlug={workspaceSlug} />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}


