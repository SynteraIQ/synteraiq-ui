'use client';

import { exportWithPermissions } from "@/src/features/compliance/hoc/export-with-permissions";
import { FormProposal } from "@/src/features/proposals/ui/FormProposal";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { IQPanelView, useIqPanel, PlaybookSubNavWithDropdown, getPlaybookColors } from "@synteraiq/design-system";
import { useRouter, usePathname, useParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';

export const EditProposalViewComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const slug = params?.slug as string;
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');

    const { SidebarButton, viewProps, updateActiveView } = useIqPanel();
    const quickActions = useFilteredQuickActions('proposal');

    const proposalId = viewProps.proposalId;

    const handleBack = () => {
        // Go back to proposals list view within same panel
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
            toast.error("Proposal not found");
            handleBack();
            return;
        }
    }, [viewProps && !proposalId]);


    return <IQPanelView quickActions={quickActions}>
        <PlaybookSubNavWithDropdown
            playbook={{
                name: 'AI CapEx Assistant',
                slug: 'capex',
                color: colors.hex
            }}
            tabs={CAPEX_SUBMENU_TABS_V2}
            baseHref={prefix + '/finance/capex'}
            currentPath={pathname}
            onNavigate={(path) => router.push(path)}
        />
        <FormProposal
            onSuccessSubmit={handleSuccessSubmit}
            onErrorSubmit={handleErrorSubmit}
            onCancel={handleBack}
            proposalIdToEdit={proposalId}
        />
    </IQPanelView>
};

export const EditProposalView = exportWithPermissions(EditProposalViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.UPDATE]);
