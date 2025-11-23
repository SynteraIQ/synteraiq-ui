'use client';

import { ProposalIQProvider } from '@/src/capex/providers/ProposalIQContext';
import { CreateProposalView } from './views/CreateProposalView';
import { ProposalsListView } from './views/ProposalsListView';
import { EditProposalView } from './views/EditProposalView';
import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, ChatDrawer, CAPEX_PROPOSALS_CONTEXT } from '@synteraiq/design-system';
import { PlaybookRouteProvider } from '@/src/contexts/PlaybookRouteContext';
import { useState } from 'react';
import { MessageSquare } from 'lucide-react';

/**
 * Proposals Page - New Path-Based Routing
 *
 * URL: /{slug}/playbooks/{playbookSlug}/proposals
 *
 * This page uses the new path-based routing architecture:
 * - Playbook context from URL path (no query params!)
 * - Uses PlaybookRouteProvider for shared playbook data
 * - ProposalIQProvider will be updated to use usePlaybookRoute()
 * 
 * Integrated ChatDrawer for contextual CapEx Proposals assistance
 */
export default function ProposalsPage() {
  const [isChatDrawerOpen, setIsChatDrawerOpen] = useState(false);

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
  ];

  return (
    <IQPanelWrapper>
      <PlaybookRouteProvider>
        <ProposalIQProvider>
          <div className="relative h-full">
            <IQPanel views={views} />

            {/* Floating Action Button for CapEx Proposals Assistant */}
            <button
              onClick={() => setIsChatDrawerOpen(true)}
              className="fixed bottom-6 right-6 z-[9999] p-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-purple-300"
              aria-label="Open Proposals Assistant"
              title="Ask about CapEx Proposals"
            >
              <MessageSquare className="w-6 h-6" />
            </button>

            {/* ChatDrawer with CapEx Proposals Context */}
            <ChatDrawer
              isOpen={isChatDrawerOpen}
              onClose={() => setIsChatDrawerOpen(false)}
              context={CAPEX_PROPOSALS_CONTEXT}
              suggestionMode="with-followups"
            />
          </div>
        </ProposalIQProvider>
      </PlaybookRouteProvider>
    </IQPanelWrapper>
  );
}
