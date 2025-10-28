'use client';

import { exportWithPermissions } from "@/src/features/compliance/hoc/export-with-permissions";
import { FormProposal } from "@/src/features/proposals/ui/FormProposal";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { IQPanelView, useIqPanel, PlaybookSubNavWithDropdown, getPlaybookColors } from "@synteraiq/design-system";
import { useRouter, usePathname, useParams, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { useRequiredPlaybookContext } from '@/src/hooks/usePlaybookContext';
import { PlaybookRequiredError } from '@/src/components/PlaybookRequired';
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';

export const EditProposalViewComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const params = useParams();
    const slug = params?.slug as string;
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');

    // Call all hooks first (before any conditional returns)
    const { SidebarButton, viewProps, updateActiveView } = useIqPanel();
    const quickActions = useFilteredQuickActions('proposal');

    // Require playbook context (check AFTER all hooks)
    let playbookId: string | null = null;
    try {
        const context = useRequiredPlaybookContext();
        playbookId = context.playbookId;
    } catch (error) {
        return (
            <PlaybookRequiredError
                entityName="Proposals"
                tabs={CAPEX_SUBMENU_TABS_V2}
                pathname={pathname}
                searchParams={searchParams}
                prefix={prefix}
            />
        );
    }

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
            queryParams={searchParams}
            onNavigate={(path) => router.push(path)}
        />
        <FormProposal
            key={proposalId || 'new'}
            onSuccessSubmit={handleSuccessSubmit}
            onErrorSubmit={handleErrorSubmit}
            onCancel={handleBack}
            proposalIdToEdit={proposalId}
        />
    </IQPanelView>
};

export const EditProposalView = exportWithPermissions(EditProposalViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.UPDATE]);
