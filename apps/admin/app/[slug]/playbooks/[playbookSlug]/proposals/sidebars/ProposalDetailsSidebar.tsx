'use client';

import { FileText } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useProposalIQ } from '@/src/features/playbooks/capex/providers/ProposalIQContext';
import { ProposalFullDetails } from '@/src/features/playbooks/capex/dynamic-components';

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

  return (
    <ProposalFullDetails
      data={selectedProposal}
      playbookSlug={playbookSlug}
      className="h-full border-0 rounded-none"
    />
  );
}