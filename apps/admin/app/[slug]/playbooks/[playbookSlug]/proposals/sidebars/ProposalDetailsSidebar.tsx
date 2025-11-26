'use client';

import { FileText } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useProposalIQ } from '@/src/features/playbooks/capex/providers/ProposalIQContext';
import { ProposalFullDetails, type ProposalFullDetailsRecord } from '@/src/features/playbooks/capex/dynamic-components';

export function ProposalDetailsSidebar() {
  const params = useParams();
  const playbookSlug = params?.playbookSlug as string || 'capex';
  const { selectedProposal } = useProposalIQ();

  if (!selectedProposal) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select a proposal from the list to view details</p>
      </div>
    );
  }

  // Map Proposal to ProposalFullDetailsRecord (convert attachments format)
  const proposalData: ProposalFullDetailsRecord = {
    ...selectedProposal,
    attachments: selectedProposal.attachments?.map(att => ({
      id: att.id || '',
      name: att.file_name || '',
      file_type: att.attachment_type || att.file_extension,
      file_size: att.file_size,
    })) || undefined,
  };

  return (
    <ProposalFullDetails
      data={proposalData}
      playbookSlug={playbookSlug}
      className="h-full border-0 rounded-none"
    />
  );
}