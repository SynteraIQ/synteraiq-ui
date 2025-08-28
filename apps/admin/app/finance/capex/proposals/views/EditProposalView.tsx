'use client';

import { FormProposal } from "@/src/features/proposals/ui/FormProposal";
import { Header, IQPanelView, useIqPanel } from "@synteraiq/design-system";
import { FileSignature } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export const EditProposalView = () => {
    const { SidebarButton, viewProps } = useIqPanel();

    const proposalId = viewProps.proposalId;

    const router = useRouter();

    const handleBack = () => {
        router.back();
    };

    const handleSuccessSubmit = () => {
        toast.success("Proposal created successfully");
        handleBack()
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
        <FormProposal onSuccessSubmit={handleSuccessSubmit} proposalIdToEdit={proposalId} />
    </IQPanelView>
};