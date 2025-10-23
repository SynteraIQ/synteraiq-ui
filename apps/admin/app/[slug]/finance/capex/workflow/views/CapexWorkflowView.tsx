'use client';

import { CAPEX_DRAFT_WORKFLOW_DATA, CAPEX_WORKFLOW_SCHEMA_CONFIG } from '@/app/demo/workflow/page';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import {
    useMutateSubmitWorkflow,
    useMutateUpdateWorkflow
} from '@/src/features/workflow-builder/api/use-workflow-api';
import { useFetchCapexWorkflow } from '@/src/features/capex/api/useFetchCapexWorkflow';
import { WorkflowBuilder } from '@/src/features/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { useFetchWorkflowRunningStatus } from '@/src/features/workflow-builder/api/use-fetch-workflow-running-status';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { IQPanelView, PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import type { Edge, Node } from '@xyflow/react';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { toast } from 'sonner';
import { CheckCircle, XCircle, Pause, UserCog } from 'lucide-react';

// ============================================================================
// MAIN VIEW COMPONENT
// ============================================================================

export const CapexWorkflowViewComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const slug = params?.slug as string;
    const searchParams = useSearchParams();
    const workflowId = searchParams.get('workflowId') ?? undefined;
    console.log('workflowId from URL:', workflowId);
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');

    // Fetch Capex workflow definition
    const { data: workflowData, isLoading, isError } = useFetchCapexWorkflow();

    // Fetch workflow execution status if workflowId is present
    const { data: executionStatusData } = useFetchWorkflowRunningStatus(
        workflowId || '',
        {
            enabled: !!workflowId,
        }
    );
    console.log('executionStatusData', executionStatusData)

    const [initialNodes, setInitialNodes] = useState<Node[]>(CAPEX_DRAFT_WORKFLOW_DATA.nodes);
    const [initialEdges, setInitialEdges] = useState<Edge[]>(CAPEX_DRAFT_WORKFLOW_DATA.edges);

    // Update nodes and edges when workflow data is fetched
    useEffect(() => {
        if (workflowData && !isError) {
            // If fetch succeeds, use the fetched data
            setInitialNodes(workflowData.nodes);
            setInitialEdges(workflowData.edges);
        } else if (isError) {
            // If fetch fails, use the draft workflow data
            setInitialNodes(CAPEX_DRAFT_WORKFLOW_DATA.nodes);
            setInitialEdges(CAPEX_DRAFT_WORKFLOW_DATA.edges);
        }
    }, [workflowData, isError]);

    // Initialize mutations
    const submitMutation = useMutateSubmitWorkflow();

    // Use fetched data or empty arrays
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Handle workflow submission
    const handleSubmit = useCallback((nodes: Node[], edges: Edge[]) => {
        // Submit workflow
        submitMutation.mutate(
            {
                name: 'CapEx Approval Workflow',
                description: 'CapEx approval workflow',
                workflow_type: 'capex_workflow',
                react_flow: {
                    nodes,
                    edges
                },
            },
            {
                onSuccess: (response) => {
                    toast.success('Workflow submitted successfully');
                    console.log('Workflow submitted:', response.id);
                    // Optionally navigate to the new workflow
                    // router.push(`${prefix}/finance/capex/workflow?id=${response.id}`);
                },
                onError: (error) => {
                    toast.error(`Failed to submit workflow: ${error.message}`);
                },
                onSettled: () => {
                    setIsSubmitting(false);
                },
            }
        );
    }, [submitMutation]);

    // Handle workflow node actions
    const handleCapexAction = useCallback((node: Node, action: string) => {
        console.log('Capex action triggered:', { action, nodeId: node.id, nodeType: node.data.nodeType, workflowId });
        toast.info(`Action "${action}" triggered for node: ${node.data.label}`);

        // TODO: Implement actual action logic here
        // This is where you would make API calls or update workflow state
    }, [workflowId]);

    // Generate node actions based on node type
    const nodeActions = useCallback((node: Node) => {
        if (!workflowId) return [];

        const nodeType = node.data.nodeType;
        console.log(node)

        switch (nodeType) {
            case 'role':
                return [
                    {
                        label: 'Approve',
                        icon: <CheckCircle className="h-4 w-4" />,
                        onClick: () => handleCapexAction(node, 'approve'),
                        variant: 'default' as const,
                    },
                    {
                        label: 'Reject',
                        icon: <XCircle className="h-4 w-4" />,
                        onClick: () => handleCapexAction(node, 'reject'),
                        variant: 'destructive' as const,
                    },
                    {
                        label: 'Pause',
                        icon: <Pause className="h-4 w-4" />,
                        onClick: () => handleCapexAction(node, 'pause'),
                        variant: 'default' as const,
                    },

                ];
            default:
                return [];
        }
    }, [handleCapexAction, workflowId]);


    return (
        <IQPanelView showChat={false}>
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
            {isLoading ? (
                <div className="flex items-center justify-center h-96">
                    <p className="text-muted-foreground">Loading workflow...</p>
                </div>
            ) : (
                <div className="h-[calc(80vh)]">
                    <WorkflowBuilder
                        workflowSchemaConfig={CAPEX_WORKFLOW_SCHEMA_CONFIG}
                        initialNodes={initialNodes}
                        initialEdges={initialEdges}
                        executionStatusData={executionStatusData}
                        onSubmit={!workflowId ? handleSubmit : undefined}
                        hideJsonView={true}
                        isSubmitting={isSubmitting}
                        onNodeActions={nodeActions}
                    />
                </div>
            )}
        </IQPanelView>
    );
};

// Export with permissions
export const CapexWorkflowView = exportWithPermissions(
    CapexWorkflowViewComponent,
    [PERMISSIONS.CAPEX_PROPOSAL.CREATE]
);

