'use client';

import { exportWithPermissions } from "@/src/features/compliance/hoc/export-with-permissions";
import { FormProposal } from "@/src/features/proposals/ui/FormProposal";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { IQPanelView, useIqPanel, PlaybookSubNav, getPlaybookColors } from "@synteraiq/design-system";
import { useRouter, usePathname, useParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export const EditProposalViewComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const slug = params?.slug as string;
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');

    const { SidebarButton, viewProps } = useIqPanel();

    const proposalId = viewProps.proposalId;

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
        <PlaybookSubNav
            playbook={{
                name: 'AI CapEx Assistant',
                slug: 'capex',
                color: colors.hex
            }}
            tabs={[
                { id: 'insights', label: 'AI Insights', route: '', description: 'Analytics dashboard' },
                { id: 'aop', label: 'AOP Upload', route: '/aop', description: 'Upload annual operating plan' },
                { id: 'projects', label: 'Projects', route: '/projects', description: 'Track projects' },
                { id: 'proposals', label: 'Proposals', route: '/proposals', description: 'Manage proposals' },
                { id: 'approvals', label: 'Approvals', route: '/approvals', description: 'Review approvals' },
                { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload CapEx documents' },
                { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask about CapEx' },
                { id: 'workflow', label: 'Workflow', route: '/workflow', description: 'Manage workflow' }

            ]}
            baseHref={prefix + '/finance/capex'}
            currentPath={pathname}
            onNavigate={(path) => router.push(path)}
        />
        <FormProposal
            onSuccessSubmit={handleSuccessSubmit}
            onErrorSubmit={handleErrorSubmit}
            proposalIdToEdit={proposalId}
        />
    </IQPanelView>
};

export const EditProposalView = exportWithPermissions(EditProposalViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.UPDATE]);
