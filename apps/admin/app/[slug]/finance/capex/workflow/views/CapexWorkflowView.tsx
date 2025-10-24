'use client';

import { CAPEX_DRAFT_WORKFLOW_DATA, CAPEX_WORKFLOW_SCHEMA_CONFIG } from '@/app/demo/workflow/workflow-config';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import {
    useMutateSubmitWorkflow,
    useMutateUpdateWorkflow
} from '@/src/features/workflow-builder/api/use-workflow-api';
import { useFetchCapexWorkflow } from '@/src/features/capex/api/useFetchCapexWorkflow';
import { getCapexNodeActions, mapRunningStatusForCapex } from '@/src/features/capex/utils/workflow-capex';
import { WorkflowBuilder } from '@/src/features/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { useFetchWorkflowRunningStatus } from '@/src/features/workflow-builder/api/use-fetch-workflow-running-status';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { IQPanelView, PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import type { Edge, Node } from '@xyflow/react';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { toast } from 'sonner';

// ============================================================================
// MAIN VIEW COMPONENT
// ============================================================================

export const CapexWorkflowViewComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const slug = params?.slug as string;
    const searchParams = useSearchParams();
    const workflowId = searchParams.get('workflow_definition_id') ?? undefined;
    console.log('workflowId from URL:', workflowId);
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');

    // Fetch Capex workflow definition
    const { data: workflowData, isLoading, isError, error } = useFetchCapexWorkflow();

    // Fetch workflow execution status if workflowId is present
    const { data: executionStatusData } = useFetchWorkflowRunningStatus(
        workflowId || '',
        {
            enabled: !!workflowId,
        }
    );

    const [template, setTemplate] = useState<{ nodes: Node[], edges: Edge[] }>({
        nodes: CAPEX_DRAFT_WORKFLOW_DATA.nodes,
        edges: CAPEX_DRAFT_WORKFLOW_DATA.edges
    });

    // Update template when workflow data is fetched
    useEffect(() => {
        if (workflowData && !isError) {
            // If fetch succeeds, use the fetched data
            setTemplate(workflowData.template);
        } else if (isError) {
            // If fetch fails or workflow not configured, use the draft workflow data
            console.log('Workflow fetch error, using draft data:', error);
            const errorMessage = (error as Error)?.message || 'Unknown error';

            // Show informative message based on error type
            if (errorMessage.includes('not been configured')) {
                toast.info('Workflow not configured yet. You can design and submit a new workflow below.');
            } else if (!errorMessage.includes('not found')) {
                // Only show error toast for unexpected errors (not 404)
                toast.error(`Failed to load workflow: ${errorMessage}`);
            }

            setTemplate({
                nodes: CAPEX_DRAFT_WORKFLOW_DATA.nodes,
                edges: CAPEX_DRAFT_WORKFLOW_DATA.edges
            });
        }
    }, [workflowData, isError, error]);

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

    // Map execution status data using the CAPEX-specific utility
    // This translates agent_id to node IDs and sets appropriate labels/variants
    const mappedExecutionData = useMemo(() =>
        mapRunningStatusForCapex({
            executionStatusData,
            template
        }),
        [executionStatusData, template]
    );

    // Generate node actions based on execution data
    // Uses the reusable getCapexNodeActions utility with status-based logic
    const nodeActions = useCallback((node: Node, executionData?: any) => {
        // Only show actions when viewing a running workflow
        if (!workflowId) return [];

        console.log('[CapexWorkflow] Node actions requested:', {
            nodeId: node.id,
            nodeType: node.data.nodeType,
            nodeLabel: node.data.label,
            hasExecutionData: !!executionData,
            executionData
        });

        // Use the CAPEX-specific utility to generate actions based on status
        return getCapexNodeActions(executionData);
    }, [workflowId]);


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
                        template={template}
                        executionStatusData={mappedExecutionData}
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

