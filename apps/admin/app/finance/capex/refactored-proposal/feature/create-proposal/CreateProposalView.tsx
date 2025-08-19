'use client';

import { ArrowLeft } from "lucide-react";
import { FormProposal } from "@/src/features/proposals/ui/FormProposal/FormProposal";
import { Button, useIqPanel } from "@synteraiq/design-system";

export const CreateProposalView = () => {
    const { setActiveViewId } = useIqPanel();

    const handleBack = () => {
        setActiveViewId("list-proposals");
    };

    return <>
        <div className="flex items-center pb-2 flex-shrink-0">
            <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                className="flex items-center gap-2 px-2"
            >
                <ArrowLeft className="w-4 h-4" />
                Back
            </Button>
        </div>
        <FormProposal />
    </>
};