'use client';

import { ProposalWorkflow } from '@/app/[slug]/playbooks/[playbookSlug]/proposals/sidebars/ProposalWorkflow';
import { useFetchSingleCapexProposal } from '@/src/features/playbooks/capex/proposals/api/useFetchSingleCapexProposal';
import { ProposalDetailsProps } from './ProposalDetails.types';
import { Loader2 } from 'lucide-react';

/**
 * Dynamic component wrapper for ProposalWorkflow.
 * Fetches proposal by ID and passes it directly to the standalone ProposalWorkflow component.
 * Does not require ProposalIQProvider or IQPanelProvider.
 */
export function ProposalDetails({ proposal_id: proposalId }: ProposalDetailsProps) {
    // Fetch the proposal by ID
    const { data: proposal, isLoading, error } = useFetchSingleCapexProposal({
        id: proposalId,
        enabled: !!proposalId
    });

    if (!proposalId) {
        return (
            <div className="flex items-center justify-center h-full p-8">
                <p className="text-sm text-muted-foreground">No proposal ID provided</p>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full p-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-full p-8">
                <p className="text-sm text-destructive">Failed to load proposal</p>
            </div>
        );
    }

    return (
        <div className="h-full w-full">
            <ProposalWorkflow proposal={proposal} />
        </div>
    );
}

export default ProposalDetails;
