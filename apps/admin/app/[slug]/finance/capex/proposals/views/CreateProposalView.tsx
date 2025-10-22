'use client';

import { FormProposal } from "@/src/features/proposals/ui/FormProposal";
import { useIqPanel, IQPanelView, PlaybookSubNav, getPlaybookColors } from "@synteraiq/design-system";
import { toast } from "sonner";
import { exportWithPermissions } from "@/src/features/compliance/hoc/export-with-permissions";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { useRouter, usePathname, useParams } from 'next/navigation';

export const CreateProposalViewComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const slug = params?.slug as string;
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');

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
        />
    </IQPanelView>
};

export const CreateProposalView = exportWithPermissions(CreateProposalViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.CREATE]);
