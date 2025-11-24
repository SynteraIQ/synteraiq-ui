'use client';

import { ProposalIQProvider } from '@/src/features/playbooks/capex/providers/ProposalIQContext';
import { CreateProposalView } from './views/CreateProposalView';
import { ProposalsListView } from './views/ProposalsListView';
import { EditProposalView } from './views/EditProposalView';
import { ViewProposalView } from './views/ViewProposalView';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { PlaybookRouteProvider } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';

/**
 * Proposals Page - New Path-Based Routing
 *
 * URL: /{slug}/playbooks/{playbookSlug}/proposals
 *
 * This page uses the new path-based routing architecture:
 * - Playbook context from URL path (no query params!)
 * - Uses PlaybookRouteProvider for shared playbook data
 * - ProposalIQProvider will be updated to use usePlaybookRoute()
 */
export default function ProposalsPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'list-proposals',
      mainComponent: <ProposalsListView />,
    },
    {
      id: 'create-proposal',
      mainComponent: <CreateProposalView />,
    },
    {
      id: 'edit-proposal',
      mainComponent: <EditProposalView />,
    },
    {
      id: 'view-proposal',
      mainComponent: <ViewProposalView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <PlaybookRouteProvider>
        <ProposalIQProvider>
          <IQPanel views={views} />
        </ProposalIQProvider>
      </PlaybookRouteProvider>
    </IQPanelWrapper>
  );
}
