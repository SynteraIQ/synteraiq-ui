'use client';

import { FileSignature } from "lucide-react";
import { FormProposal } from "@/src/features/proposals/ui/FormProposal";
import { Header, useIqPanel, IQPanelView } from "@synteraiq/design-system";
import { toast } from "sonner";

export const CreateProposalView = () => {
    const { updateActiveView, SidebarButton } = useIqPanel();

    const handleBack = () => {
        // Navigate back to proposals list
        updateActiveView("list-proposals");
    };

    const handleSuccessSubmit = () => {
        toast.success("Proposal created successfully");
        handleBack()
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
        <FormProposal onSuccessSubmit={handleSuccessSubmit} />
    </IQPanelView>
};