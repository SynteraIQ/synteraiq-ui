import { ProposalInsightsPanel } from "@/app/finance/capex/proposals/sidebars/ProposalInsightsPanel";
import { useProposalIQ } from "../ProposalIQContext";

export const ProposalInsightsSidebar = () => {
    const { proposals } = useProposalIQ();
    return (
        <ProposalInsightsPanel proposals={proposals} />
    );
}