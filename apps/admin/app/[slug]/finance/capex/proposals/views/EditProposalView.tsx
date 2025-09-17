'use client';

import { exportWithPermissions } from "@/src/features/compliance/hoc/export-with-permissions";
import { FormProposal } from "@/src/features/proposals/ui/FormProposal";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { Header, IQPanelView, useIqPanel } from "@synteraiq/design-system";
import { FileSignature } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export const EditProposalViewComponent = () => {
    const { SidebarButton, viewProps } = useIqPanel();

    const proposalId = viewProps.proposalId;

    const router = useRouter();

    const handleBack = () => {
        router.back();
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
            toast.error("Proposal not found");
            handleBack();
            return;
        }
    }, [viewProps && !proposalId]);


    return <IQPanelView>
        <Header
            backButton
            onBack={handleBack}
            title="Edit Proposal"
            description="Edit an existing CapEx proposal"
            icon={<FileSignature className="h-4 w-4 text-blue-600" />}
            rightElements={(
                <SidebarButton />
            )}
        />
        <FormProposal
            onSuccessSubmit={handleSuccessSubmit}
            onErrorSubmit={handleErrorSubmit}
            proposalIdToEdit={proposalId}
        />
    </IQPanelView>
};

export const EditProposalView = exportWithPermissions(EditProposalViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.UPDATE]);
