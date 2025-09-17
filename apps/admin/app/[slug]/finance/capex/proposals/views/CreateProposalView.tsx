'use client';

import { FileSignature } from "lucide-react";
import { FormProposal } from "@/src/features/proposals/ui/FormProposal";
import { Header, useIqPanel, IQPanelView } from "@synteraiq/design-system";
import { toast } from "sonner";
import { exportWithPermissions } from "@/src/features/compliance/hoc/export-with-permissions";
import { PERMISSIONS } from "@synteraiq/compliance-iq";

export const CreateProposalViewComponent = () => {
    const { updateActiveView, SidebarButton } = useIqPanel();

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

    return <IQPanelView>
        <Header
            backButton
            onBack={handleBack}
            title="Create Proposal"
            description="Create a new CapEx proposal"
            icon={<FileSignature className="h-4 w-4 text-blue-600" />}
            rightElements={(
                <SidebarButton />
            )}
        />
        <FormProposal
            onSuccessSubmit={handleSuccessSubmit}
            onErrorSubmit={handleErrorSubmit}
        />
    </IQPanelView>
};

export const CreateProposalView = exportWithPermissions(CreateProposalViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.CREATE]);
