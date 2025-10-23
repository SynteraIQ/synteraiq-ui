'use client';

import { FormProposal } from "@/src/features/proposals/ui/FormProposal";
import { useIqPanel, IQPanelView, PlaybookSubNav, getPlaybookColors, Alert, AlertDescription, AlertTitle } from "@synteraiq/design-system";
import { toast } from "sonner";
import { exportWithPermissions } from "@/src/features/compliance/hoc/export-with-permissions";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { useRouter, usePathname, useParams } from 'next/navigation';
import { useFetchCapexWorkflow } from "@/src/features/capex/api/useFetchCapexWorkflow";
import { AlertCircle } from "lucide-react";

export const CreateProposalViewComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const slug = params?.slug as string;
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');

    const { updateActiveView, SidebarButton } = useIqPanel();

    // Fetch workflow to validate it's configured before allowing submission
    const { data: workflowData, error: workflowError, isLoading: isLoadingWorkflow } = useFetchCapexWorkflow(true);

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

        {/* Workflow Configuration Error Alert */}
        {workflowError && (
            <div className="px-6 pt-4">
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Workflow Not Configured</AlertTitle>
                    <AlertDescription>
                        The CapEx workflow has not been configured yet. Please configure the workflow before creating proposals.{' '}
                        <a
                            href={`${prefix}/finance/capex/workflow`}
                            onClick={(e) => {
                                e.preventDefault();
                                router.push(`${prefix}/finance/capex/workflow`);
                            }}
                            className="font-medium underline underline-offset-4 hover:no-underline"
                        >
                            Go to Workflow Builder
                        </a>
                    </AlertDescription>
                </Alert>
            </div>
        )}

        <FormProposal
            onSuccessSubmit={handleSuccessSubmit}
            onErrorSubmit={handleErrorSubmit}
            workflowError={!!workflowError}
            workflowId={workflowData?.workflow_id}
        />
    </IQPanelView>
};

export const CreateProposalView = exportWithPermissions(CreateProposalViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.CREATE]);
