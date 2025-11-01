'use client';

import { exportWithPermissions } from "@/src/features/shared/compliance/hoc/export-with-permissions";
import { FormProposal } from "@/src/features/capex/proposals/ui/FormProposal";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { useIqPanel } from "@synteraiq/design-system";
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { useFilteredQuickActions } from '@/src/shared/hooks/use-filtered-quick-actions';

interface RouteParams {
    slug?: string;
    playbookSlug?: string;
    workspaceSlug?: string;
}

export const EditProposalViewComponent = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const params = useParams() as RouteParams;
    const slug = params.slug as string;
    const workspaceSlug = params.workspaceSlug;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;

    const { viewProps, updateActiveView } = useIqPanel();
    const quickActions = useFilteredQuickActions('proposal');

    // Get proposalId from viewProps or URL params
    const proposalId = viewProps.proposalId || searchParams.get('proposalId');

    const handleBack = () => {
        // Go back to proposals list view within same panel
        // Update URL to show list view
        const currentParams = new URLSearchParams(searchParams.toString());
        const playbookId = currentParams.get('playbook_id');

        // Build URL with list-proposals view
        const url = playbookId
            ? `${prefix}/finance/capex/proposals?view=list-proposals&playbook_id=${playbookId}`
            : `${prefix}/finance/capex/proposals?view=list-proposals`;

        router.push(url);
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
