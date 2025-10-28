'use client';

import { FormProposal } from "@/src/features/proposals/ui/FormProposal";
import { useIqPanel, IQPanelView, PlaybookSubNavWithDropdown, getPlaybookColors } from "@synteraiq/design-system";
import { toast } from "sonner";
import { exportWithPermissions } from "@/src/features/compliance/hoc/export-with-permissions";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { useRouter, usePathname, useParams, useSearchParams } from 'next/navigation';
import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { useRequiredPlaybookContext } from '@/src/hooks/usePlaybookContext';
import { PlaybookRequiredError } from '@/src/components/PlaybookRequired';
// Workflow is now handled automatically by autonomous agents
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';

export const CreateProposalViewComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const params = useParams();
    const slug = params?.slug as string;
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');

    // Require playbook context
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

    const { updateActiveView, SidebarButton } = useIqPanel();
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

        {/* Workflow is now handled automatically by autonomous agents */}

        <FormProposal
            onSuccessSubmit={handleSuccessSubmit}
            onErrorSubmit={handleErrorSubmit}
            onCancel={handleBack}
            workflowError={false}
            workflowId={undefined}
        />
    </IQPanelView>
};

export const CreateProposalView = exportWithPermissions(CreateProposalViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.CREATE]);
