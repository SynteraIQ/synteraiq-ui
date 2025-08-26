import { ProposalInsightsPanel } from "@/src/features/proposals/ui/ProposalInsightsPanel";
import { useProposalIQ } from "../ProposalIQContext";

export const ProposalInsightsSidebar = () => {
    const { proposals } = useProposalIQ();
    return (
        <ProposalInsightsPanel proposals={proposals} />
    );
}