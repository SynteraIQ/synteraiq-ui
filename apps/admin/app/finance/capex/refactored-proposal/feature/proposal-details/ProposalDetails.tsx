'use client';

import { useIqPanel } from "@synteraiq/design-system";
import { useProposalIQ } from "../../context/ProposalIQContext";
import { ProposalDetailsPanel } from "../../../proposal/components/ProposalDetailsPanel";

export const ProposalDetails = () => {

    const { selectedProposal } = useProposalIQ();


    return (
        <ProposalDetailsPanel proposal={selectedProposal as any} />
    );
};