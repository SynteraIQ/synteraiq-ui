'use client';

import { useMutateSubmitProposal } from "@/src/features/proposals/api/useMutateSubmitProposal";
import { toast } from "sonner";
import { ProposalDetailsPanel } from "../../../../../src/features/proposals/ui/ProposalDetailsPanel";
import { useProposalIQ } from "../ProposalIQContext";

export const ProposalDetailsSidebar = () => {
    const { selectedProposal } = useProposalIQ();
    const submitMutation = useMutateSubmitProposal();

    // Handle proposal submission
    const handleSubmit = async (proposalId: string) => {
        try {
            await submitMutation.mutateAsync({
                proposalId,
                notes: 'Submitted for approval'
            });
            toast.success('Proposal submitted for approval');
        } catch (error) {
            toast.error('Failed to submit proposal');
            console.error('Submit error:', error);
        }
    };

    return (
        <ProposalDetailsPanel
            proposal={selectedProposal}
            onSubmit={handleSubmit}
        />
    );
};