'use client';

import { Button } from '@synteraiq/design-system';
import { ArrowLeft, FileText } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useFetchSingleCapexProposal } from '@/src/features/playbooks/capex/proposals/api/useFetchSingleCapexProposal';
import { ProposalFullDetails, type ProposalFullDetailsRecord } from '@/src/features/playbooks/capex/dynamic-components';
import { useIqPanel } from '@synteraiq/design-system';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';

export function ViewProposalView() {
  const params = useParams();
  const playbookSlug = params?.playbookSlug as string || 'capex';
  const { viewProps, updateActiveView } = useIqPanel();

  // Get proposalId from viewProps
  const proposalId = viewProps?.proposalId;

  // Fetch single proposal
  const { data: proposal, isLoading, error } = useFetchSingleCapexProposal({
    id: proposalId || '',
    enabled: !!proposalId,
  });

  const handleBack = () => {
    updateActiveView('list-proposals');
  };

  useEffect(() => {
    if (!proposalId) {
      console.warn('ViewProposalView: No proposalId found, redirecting to list');
      toast.error('Proposal not found');
      handleBack();
    }
  }, [proposalId]);

  if (isLoading) {
    return (
      <PlaybookIQPanelView>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-sm text-muted-foreground">Loading proposal...</p>
          </div>
        </div>
      </PlaybookIQPanelView>
    );
  }

  if (error || !proposal) {
    return (
      <PlaybookIQPanelView>
        <div className="p-6">
          <Button variant="ghost" size="sm" onClick={handleBack} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Proposals
          </Button>
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Proposal not found</p>
            </div>
          </div>
        </div>
      </PlaybookIQPanelView>
    );
  }

  return (
    <PlaybookIQPanelView>
      <div className="flex flex-col h-full">
        {/* Back Button Header */}
        <div className="px-4 py-3 border-b bg-background">
          <Button variant="ghost" size="sm" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Proposals
          </Button>
        </div>

        {/* Unified Proposal Details Component */}
        <div className="flex-1 overflow-hidden">
          <ProposalFullDetails
            data={{
              ...proposal,
              attachments: proposal?.attachments?.map(att => ({
                id: att.id || '',
                name: att.file_name || '',
                file_type: att.attachment_type || att.file_extension,
                file_size: att.file_size,
              })) || undefined,
            } as ProposalFullDetailsRecord}
            playbookSlug={playbookSlug}
            className="h-full border-0 rounded-none"
          />
        </div>
      </div>
    </PlaybookIQPanelView>
  );
}
