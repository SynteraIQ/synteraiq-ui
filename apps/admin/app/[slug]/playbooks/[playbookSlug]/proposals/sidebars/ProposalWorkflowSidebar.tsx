'use client';

import { useProposalIQ } from "@/src/features/playbooks/capex/providers/ProposalIQContext";
import { ProposalWorkflow } from './ProposalWorkflow';

/**
 * Wrapper component that uses ProposalIQContext to get the selected proposal
 * and passes it to the standalone ProposalWorkflow component.
 */
export const ProposalWorkflowSidebar = () => {
    const { selectedProposal, setSelectedProposal } = useProposalIQ();

    return (
        <ProposalWorkflow
            proposal={selectedProposal}
            onProposalChange={setSelectedProposal}
        />
    );
};