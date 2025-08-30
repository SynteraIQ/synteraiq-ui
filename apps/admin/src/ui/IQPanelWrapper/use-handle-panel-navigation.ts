import { useIqPanel } from "@synteraiq/design-system";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";

/**
 * React hook to handle navigation to the active view
 * Example: 
 * - finance/capex/proposals/iq?view=list-proposals
 * - finance/capex/approvals/iq?view=approval-reason&approvalId=123&action=hold
 */
export const useHandlePanelNavigation = () => {

    const searchParams = useSearchParams();
    const view = useMemo(() => searchParams.get('view'), [searchParams]);
    const additionalParams = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);

    const { updateActiveView } = useIqPanel();

    useEffect(() => {
        if (view) {
            // Processing view navigation
            updateActiveView(view, additionalParams);
        }
    }, [view, additionalParams]);
};
