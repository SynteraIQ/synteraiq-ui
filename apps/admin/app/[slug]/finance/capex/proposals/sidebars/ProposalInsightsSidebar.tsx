import { ProposalInsightsPanel } from "./ProposalInsightsPanel";
import { useProposalIQ } from "@/src/providers/ProposalIQContext";

export const ProposalInsightsSidebar = () => {
    const { proposals } = useProposalIQ();
    return (
        <ProposalInsightsPanel proposals={proposals} />
    );
}