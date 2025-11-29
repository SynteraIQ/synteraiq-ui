import { ProposalInsightsPanel } from "./ProposalInsightsPanel";
import { useProposalIQ } from "@/src/features/playbooks/capex/providers/ProposalIQContext";
import { FiscalYearToggle } from "@/src/features/platform/budget/ui/FiscalYearToggle/FiscalYearToggle";

export const ProposalInsightsSidebar = () => {
    const { proposals, fiscalYear, setFiscalYear, fiscalYears, currentFiscalYear } = useProposalIQ();

    return (
        <div className="space-y-4">
            {/* Fiscal Year Toggle */}
            <div className="px-4 py-2 border-b">
                <FiscalYearToggle
                    fiscalYear={fiscalYear}
                    onFiscalYearChange={setFiscalYear}
                    fiscalYears={fiscalYears}
                    currentFiscalYear={currentFiscalYear}
                />
            </div>

            {/* Insights Panel */}
            <div className="px-4">
                <ProposalInsightsPanel
                    proposals={proposals}
                    fiscalYear={fiscalYear}
                />
            </div>
        </div>
    );
}