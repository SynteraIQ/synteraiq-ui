'use client';

import { CAPEX_DRAFT_WORKFLOW_DATA, CAPEX_WORKFLOW_SCHEMA_CONFIG } from '@/app/demo/workflow/workflow-config';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import {
    useMutateSubmitWorkflow,
    useMutateUpdateWorkflow
} from '@/src/features/workflow-builder/api/use-workflow-api';
import { useFetchCapexWorkflow } from '@/src/features/capex/api/useFetchCapexWorkflow';
import { useStepApprovalAction } from '@/src/features/capex/api/useStepApprovalAction';
import { ApprovalReasonDialog } from '@/src/features/capex/ui/dialogs/ApprovalReasonDialog';
import { CapexWorkflowStepDetails } from '@/src/features/capex/ui/CapexWorkflowStepDetails';
import { mapRunningStatusForCapex } from '@/src/features/capex/utils/workflow-capex';
import { WorkflowBuilder } from '@/src/features/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { useFetchWorkflowRunningStatus, WorkflowStepStatus } from '@/src/features/workflow-builder/api/use-fetch-workflow-running-status';
import { ApprovalActions } from '@/src/features/approvals/model/types';
import { shouldShowAction } from '@/src/features/approvals/utils/actions';
import { showErrorToast } from '@/src/utils/error-handler';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { IQPanelView, PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import { CheckCircle, XCircle, Pause, PlayCircle, ExternalLink } from 'lucide-react';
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
    const workflowId = searchParams.get('workflow_run_id') ?? undefined;
    const highlightStep = searchParams.get('step_id') ?? undefined;
    console.log('highlightStep url:', highlightStep);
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

    // State for selected node (for sidebar)
    const [selectedNode, setSelectedNode] = useState<{
        node: Node;
        executionData: WorkflowStepStatus;
    } | null>(null);

    // Dialog state for approval actions
    const [dialogState, setDialogState] = useState<{
        isOpen: boolean;
        action: typeof ApprovalActions[keyof typeof ApprovalActions] | null;
        stepId: string;
        proposalName?: string;
    }>({
        isOpen: false,
        action: null,
        stepId: '',
        proposalName: undefined,
    });

    // Step approval action hook
    const { mutateAsync: executeStepAction, isPending: isSubmittingAction } = useStepApprovalAction();

    // Handle dialog submit
    const handleDialogSubmit = useCallback(async (values: { reason?: string; comment?: string }) => {
        if (!dialogState.action || !dialogState.stepId || !workflowId) {
            toast.error('Missing required information for action');
            return;
        }

        try {
            const payload = {
                stepId: dialogState.stepId,
                workflowRunId: workflowId,
                action: dialogState.action as 'approve' | 'reject' | 'hold' | 'release',
                reason: values.reason || '',
                comment: values.comment || '',
            };
            console.log('[CapexWorkflowView] Calling API with payload:', payload);

            await executeStepAction(payload);
            toast.success(`Step ${dialogState.action}ed successfully`);

            // Close dialog after successful submission
            setDialogState({
                isOpen: false,
                action: null,
                stepId: '',
                proposalName: undefined,
            });
        } catch (error) {
            console.error('[CapexWorkflowView] Error executing action:', error);
            showErrorToast(error as Error);
        }
    }, [dialogState, workflowId, executeStepAction]);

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
    const mappedExecutionData = useMemo(() => {
        const mapped = mapRunningStatusForCapex({
            executionStatusData,
            template
        });
        console.log('[CapexWorkflowView] Mapped execution data:', mapped);
        return mapped;
    }, [executionStatusData, template]);

    // Generate node actions based on execution data inline
    const nodeActions = useCallback((node: Node, _executionData?: WorkflowStepStatus) => {
        // Only show actions when viewing a running workflow
        if (!workflowId || !node) return [];

        // Find execution data for this specific node from mappedExecutionData
        const executionData = mappedExecutionData?.find(data => data.stepId === node.id);

        if (!executionData) {
            console.warn('[CapexWorkflowView] No execution data found for node:', node.id);
            return [];
        }

        const actions: any[] = [];
        const nodeType = node.data?.nodeType as string | undefined;

        // Extract data from executionData
        const proposalId = executionData.data?.proposal_id;
        const proposalName = executionData.data?.proposal_name;
        const stepId = executionData.stepId; // Node ID for UI matching
        const stepRunId = executionData.stepRunId; // Actual execution ID for API calls

        // Debug logging
        console.log('[CapexWorkflowView] nodeActions called for node:', {
            nodeId: node.id,
            nodeType,
            stepId,
            stepRunId,
            hasStepRunId: !!stepRunId,
            executionData
        });

        // For START node: Only show "View Proposal" action
        if (nodeType === 'start') {
            if (proposalId) {
                actions.push({
                    label: 'View Proposal',
                    icon: <ExternalLink className="h-4 w-4" />,
                    onClick: () => {
                        const currentPath = window.location.pathname;
                        const slugMatch = currentPath.match(/^\/([^\/]+)\//);
                        const slug = slugMatch ? slugMatch[1] : '';
                        const workspaceMatch = currentPath.match(/\/workspaces\/([^\/]+)\//);
                        const workspaceSlug = workspaceMatch ? workspaceMatch[1] : null;
                        const baseUrl = workspaceSlug
                            ? `/${slug}/workspaces/${workspaceSlug}`
                            : `/${slug}`;
                        const url = `${baseUrl}/finance/capex/proposals/${proposalId}`;
                        window.open(url, '_blank');
                    },
                    variant: 'default',
                });
            }
            return actions;
        }

        // For ROLE nodes: Show approval actions based on status
        if (nodeType === 'role') {
            // Use actual status from execution data (already ProposalStatus)
            const approvalData = {
                id: stepRunId || stepId,
                status: executionData.data?.status, // Already ProposalStatus from backend
                proposal_name: proposalName,
                department: executionData.data?.department_name || '',
                amount: executionData.data?.amount || 0,
            };

            // Approve action
            if (shouldShowAction(approvalData as any, 'approve')) {
                actions.push({
                    label: 'Approve',
                    icon: <CheckCircle className="h-4 w-4" />,
                    onClick: async () => {
                        if (!stepRunId) {
                            toast.error('Step execution ID is missing');
                            console.error('[CapexWorkflowView] stepRunId is undefined for node:', stepId);
                            return;
                        }
                        try {
                            await executeStepAction({
                                stepId: stepRunId, // Use stepRunId for API call
                                workflowRunId: workflowId,
                                action: 'approve',
                                comment: 'Approved via workflow builder',
                            });
                            toast.success('Step approved successfully');
                        } catch (error) {
                            showErrorToast(error as Error);
                        }
                    },
                    variant: 'default',
                });
            }

            // Reject action
            if (shouldShowAction(approvalData, 'reject')) {
                actions.push({
                    label: 'Reject',
                    icon: <XCircle className="h-4 w-4" />,
                    onClick: () => {
                        if (!stepRunId) {
                            toast.error('Step execution ID is missing');
                            console.error('[CapexWorkflowView] stepRunId is undefined for node:', stepId);
                            return;
                        }
                        setDialogState({
                            isOpen: true,
                            action: ApprovalActions.REJECT,
                            stepId: stepRunId, // Store stepRunId for API call
                            proposalName,
                        });
                    },
                    variant: 'destructive',
                });
            }

            // Hold action
            if (shouldShowAction(approvalData as any, 'hold')) {
                actions.push({
                    label: 'Hold',
                    icon: <Pause className="h-4 w-4" />,
                    onClick: () => {
                        if (!stepRunId) {
                            toast.error('Step execution ID is missing');
                            console.error('[CapexWorkflowView] stepRunId is undefined for node:', stepId);
                            return;
                        }
                        setDialogState({
                            isOpen: true,
                            action: ApprovalActions.HOLD,
                            stepId: stepRunId, // Store stepRunId for API call
                            proposalName,
                        });
                    },
                    variant: 'default',
                });
            }

            // Release action
            if (shouldShowAction(approvalData as any, 'release')) {
                actions.push({
                    label: 'Resume',
                    icon: <PlayCircle className="h-4 w-4" />,
                    onClick: () => {
                        if (!stepRunId) {
                            toast.error('Step execution ID is missing');
                            console.error('[CapexWorkflowView] stepRunId is undefined for node:', stepId);
                            return;
                        }
                        setDialogState({
                            isOpen: true,
                            action: ApprovalActions.RELEASE,
                            stepId: stepRunId, // Store stepRunId for API call
                            proposalName,
                        });
                    },
                    variant: 'default',
                });
            }

            // View Proposal action
            if (proposalId) {
                actions.push({
                    label: 'View Proposal',
                    icon: <ExternalLink className="h-4 w-4" />,
                    onClick: () => {
                        const currentPath = window.location.pathname;
                        const slugMatch = currentPath.match(/^\/([^\/]+)\//);
                        const slug = slugMatch ? slugMatch[1] : '';
                        const workspaceMatch = currentPath.match(/\/workspaces\/([^\/]+)\//);
                        const workspaceSlug = workspaceMatch ? workspaceMatch[1] : null;
                        const baseUrl = workspaceSlug
                            ? `/${slug}/workspaces/${workspaceSlug}`
                            : `/${slug}`;
                        const url = `${baseUrl}/finance/capex/proposals/${proposalId}`;
                        window.open(url, '_blank');
                    },
                    variant: 'default',
                });
            }
        }

        return actions;
    }, [workflowId, executeStepAction, mappedExecutionData]);


    // Handle node selection (for sidebar)
    const handleSelectNode = useCallback((node: Node, executionData?: WorkflowStepStatus) => {
        // Look up the full execution data from mappedExecutionData based on node ID
        const fullExecutionData = mappedExecutionData?.find(data => data.stepId === node.id);

        if (fullExecutionData) {
            console.log('[CapexWorkflowView] Setting selected node with full execution data:', {
                nodeId: node.id,
                nodeLabel: node.data.label,
                executionData: fullExecutionData
            });
            setSelectedNode({ node, executionData: fullExecutionData });
        } else {
            console.warn('[CapexWorkflowView] No execution data found for node:', node.id);
        }
    }, [mappedExecutionData]);

    // Handle sidebar close
    const handleCloseSidebar = useCallback(() => {
        setSelectedNode(null);
    }, []);

    // Handle dialog close
    const handleCloseDialog = useCallback(() => {
        setDialogState({
            isOpen: false,
            action: null,
            stepId: '',
            proposalName: undefined,
        });
    }, []);

    return (
        <>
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
                    <div className="h-[calc(80vh)] relative">
                        <WorkflowBuilder
                            workflowSchemaConfig={CAPEX_WORKFLOW_SCHEMA_CONFIG}
                            template={template}
                            executionStatusData={mappedExecutionData}
                            onSubmit={!workflowId ? handleSubmit : undefined}
                            hideJsonView={true}
                            isSubmitting={isSubmitting}
                            onNodeActions={nodeActions}
                            onSelectNode={handleSelectNode}
                            highlightStep={highlightStep}
                        />

                        {/* Floating Sidebar for Step Details */}
                        {selectedNode && (
                            <CapexWorkflowStepDetails
                                node={selectedNode.node}
                                executionData={selectedNode.executionData}
                                onClose={handleCloseSidebar}
                            />
                        )}
                    </div>
                )}
            </IQPanelView>

            {/* Approval Reason Dialog */}
            {dialogState.action && (
                <ApprovalReasonDialog
                    isOpen={dialogState.isOpen}
                    onClose={handleCloseDialog}
                    action={dialogState.action}
                    stepId={dialogState.stepId}
                    proposalName={dialogState.proposalName}
                    isSubmitting={isSubmittingAction}
                    onSubmit={handleDialogSubmit}
                />
            )}
        </>
    );
};

// Export with permissions
export const CapexWorkflowView = exportWithPermissions(
    CapexWorkflowViewComponent,
    [PERMISSIONS.CAPEX_PROPOSAL.CREATE]
);

