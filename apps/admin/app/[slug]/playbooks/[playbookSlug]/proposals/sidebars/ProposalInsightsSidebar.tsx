import { ProposalInsightsPanel } from "./ProposalInsightsPanel";
import { useProposalIQ } from "@/src/features/playbooks/capex/providers/ProposalIQContext";

export const ProposalInsightsSidebar = () => {
    const { proposals } = useProposalIQ();

    return (
        <div className="space-y-4">
            <div className="px-4">
                <ProposalInsightsPanel proposals={proposals} />
            </div>
        </div>
    );
}