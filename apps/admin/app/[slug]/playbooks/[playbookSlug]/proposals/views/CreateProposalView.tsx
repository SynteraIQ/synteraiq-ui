'use client';

import { FormProposal } from "@/src/features/playbooks/capex/proposals/ui/FormProposal";
import { useIqPanel } from "@synteraiq/design-system";
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { toast } from "sonner";
import { exportWithPermissions } from "@/src/features/platform/compliance/hoc/export-with-permissions";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { useFilteredQuickActions } from '@/src/features/platform/common/hooks/use-filtered-quick-actions';

export const CreateProposalViewComponent = () => {
    const { updateActiveView } = useIqPanel();
    const quickActions = useFilteredQuickActions('proposal');

    // Workflow is now handled automatically by autonomous agents - no need to check

    const handleBack = () => {
        // Navigate back to proposals list
        updateActiveView("list-proposals");
    };

    const handleSuccessSubmit = () => {
        toast.success("Proposal created successfully");
        handleBack()
    };

    const handleErrorSubmit = (error: Error) => {
        // Don't navigate away on error - keep the form open
        console.error("Proposal submission error:", error);
        // Error toast is already shown by FormProposal
    };

    return <PlaybookIQPanelView quickActions={quickActions}>

        {/* Workflow is now handled automatically by autonomous agents */}

        <FormProposal
            onSuccessSubmit={handleSuccessSubmit}
            onErrorSubmit={handleErrorSubmit}
            onCancel={handleBack}
            workflowError={false}
            workflowId={undefined}
        />
    </PlaybookIQPanelView>
};

export const CreateProposalView = exportWithPermissions(CreateProposalViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.CREATE]);
