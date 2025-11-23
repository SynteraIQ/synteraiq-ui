'use client';

import { exportWithPermissions } from "@/src/features/platform/compliance/hoc/export-with-permissions";
import { FormProposal } from "@/src/features/playbooks/capex/proposals/ui/FormProposal";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { useIqPanel } from "@synteraiq/design-system";
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { useEffect } from "react";
import { toast } from "sonner";
import { useFilteredQuickActions } from '@/src/features/platform/common/hooks/use-filtered-quick-actions';

export const EditProposalViewComponent = () => {
    const { viewProps, updateActiveView } = useIqPanel();
    const quickActions = useFilteredQuickActions('proposal');

    // Get proposalId from viewProps
    const proposalId = viewProps.proposalId;

    const handleBack = () => {
        // Close the panel and navigate back to proposals list
        updateActiveView("list-proposals");
    };

    const handleSuccessSubmit = () => {
        toast.success("Proposal updated successfully");
        handleBack()
    };

    const handleErrorSubmit = (error: Error) => {
        // Don't navigate away on error - keep the form open
        console.error("Proposal update error:", error);
        // Error toast is already shown by FormProposal
    };

    useEffect(() => {
        if (!proposalId) {
            console.warn("EditProposalView: No proposalId found, redirecting to list");
            toast.error("Proposal not found");
            handleBack();
            return;
        }
        console.log("EditProposalView: Loading proposal with ID:", proposalId);
    }, [proposalId]);


    return <PlaybookIQPanelView quickActions={quickActions}>

        <FormProposal
            key={proposalId || 'new'}
            onSuccessSubmit={handleSuccessSubmit}
            onErrorSubmit={handleErrorSubmit}
            onCancel={handleBack}
            proposalIdToEdit={proposalId}
        />
    </PlaybookIQPanelView>
};

export const EditProposalView = exportWithPermissions(EditProposalViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.UPDATE]);
