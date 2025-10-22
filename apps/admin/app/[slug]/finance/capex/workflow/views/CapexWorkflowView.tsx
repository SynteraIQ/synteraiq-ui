'use client';

import { WorkflowBuilder } from '@/src/features/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { WorkflowSchema } from '@/src/features/workflow-builder/model/workflow-schema.types';
import { validateAllNodes } from '@/src/features/workflow-builder/utils/workflow-validation';
import {
    useFetchWorkflow,
    useMutateCreateWorkflow,
    useMutateUpdateWorkflow
} from '@/src/features/workflow-builder/api/use-workflow-api';
import { IQPanelView, PlaybookSubNav, getPlaybookColors, Button } from '@synteraiq/design-system';
import { useRouter, usePathname, useParams } from 'next/navigation';
import { useState, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { ReactFlowProvider, useReactFlow } from '@xyflow/react';
import type { Node, Edge } from '@xyflow/react';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

// ============================================================================
// WORKFLOW SCHEMA - Copy from demo/workflow/page.tsx
// ============================================================================

const CAPEX_WORKFLOW_SCHEMA: WorkflowSchema = {
    constraints: {
        draggable: false,
    },
    validation: {
        entryPoints: ['start'],
        exitPoints: ['end'],
    },
    layout: {
        defaultVerticalOffset: 100,
        defaultNodeSize: {
            width: 300,
            height: 100,
        },
        defaultGroupSize: {
            width: 500,
            height: 364,
        },
        groupNodeLayout: {
            spacingX: 50,
            spacingY: 50,
            paddingX: 100,
            paddingY: 100,
            headerHeight: 64,
        },
    },
    nodeSchemas: {
        // Start Step - Entry point that can only connect to groups
        start: {
            type: 'start',
            display: {
                label: 'Start Step',
                description: 'Entry point triggered when proposal is submitted',
                ignoreInCatalogue: true,
            },
            metadata: {
                agent_id: 'start',
            },
            style: {
                background: 'bg-gradient-to-br from-green-50 to-emerald-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-lg',
                hover: 'hover:shadow-xl',
            },
            header: {
                icon: 'Play',
                iconBackground: 'bg-gradient-to-br from-green-500 to-emerald-600',
                iconColor: 'text-white',
                textColor: 'text-green-900',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'badge',
                        sourceField: 'label',
                        placeholder: 'Workflow Start',
                        showIfEmpty: true,
                        className: 'bg-green-100/50 text-green-700 font-medium',
                    },
                ],
            },
            handles: [
                {
                    id: 'start-source',
                    type: 'source',
                    position: 'bottom',
                    connection: {
                        allowedNodeTypes: ['parallel', 'sequential'],
                    },
                },
            ],
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'On Proposal Submit',
                        label: 'Label',
                        description: 'The label displayed on the start step',
                    },
                },
            },
            constraints: {
                deletable: false,
            },
            defaultData: {
                nodeType: 'start',
                label: 'On Proposal Submit',
            },
        },

        // Parallel Group - Can connect to other groups
        parallel: {
            type: 'parallel',
            display: {
                label: 'Parallel Group',
                description: 'Steps that execute simultaneously',
                emptyStateMessage: 'Add steps that will execute simultaneously',
            },
            metadata: {
                agent_id: 'parallel',
            },
            header: {
                labelEditable: true,
            },
            constraints: {
                isGroup: true,
                blockedChildrenTypes: ['parallel', 'sequential'],
            },
            handles: [
                {
                    id: 'parallel-target',
                    type: 'target',
                    position: 'top',
                    connection: {
                        allowedNodeTypes: ['start', 'parallel', 'sequential'],
                    },
                },
                {
                    id: 'parallel-source',
                    type: 'source',
                    position: 'bottom',
                    connection: {
                        allowedNodeTypes: ['parallel', 'sequential'],
                    },
                },
            ],
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Parallel Group',
                        label: 'Label',
                        description: 'The label displayed on the parallel group',
                    }
                },
            },
            defaultData: {
                label: 'Parallel Group',
            },
        },

        // Sequential Group - Can connect to other groups
        sequential: {
            type: 'sequential',
            display: {
                label: 'Sequential Group',
                description: 'Steps that execute one after another',
                emptyStateMessage: 'Add steps that will execute one after another',
            },
            metadata: {
                agent_id: 'sequential',
            },
            header: {
                labelEditable: true,
            },
            constraints: {
                isGroup: true,
                blockedChildrenTypes: ['parallel', 'sequential'],
            },
            handles: [
                {
                    id: 'sequential-target',
                    type: 'target',
                    position: 'top',
                    connection: {
                        allowedNodeTypes: ['start', 'parallel', 'sequential'],
                    },
                },
                {
                    id: 'sequential-source',
                    type: 'source',
                    position: 'bottom',
                    connection: {
                        allowedNodeTypes: ['parallel', 'sequential'],
                    },
                },
            ],
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Sequential Group',
                        label: 'Label',
                        description: 'The label displayed on the sequential group',
                    },
                },
            },
            defaultData: {
                label: 'Sequential Group',
            },
        },

        // End Step - Exit point
        end: {
            type: 'end',
            display: {
                label: 'End Step',
                description: 'Exit point that marks workflow completion',
                ignoreInCatalogue: true,
            },
            metadata: {
                agent_id: 'end',
            },
            style: {
                background: 'bg-gradient-to-br from-red-50 to-rose-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-lg',
                hover: 'hover:shadow-xl',
            },
            header: {
                icon: 'Flag',
                iconBackground: 'bg-gradient-to-br from-red-500 to-rose-600',
                iconColor: 'text-white',
                textColor: 'text-red-900',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'badge',
                        sourceField: 'label',
                        placeholder: 'Workflow End',
                        showIfEmpty: true,
                        className: 'bg-red-100/50 text-red-700 font-medium',
                    },
                ],
            },
            handles: [
                {
                    id: 'end-target',
                    type: 'target',
                    position: 'top',
                    connection: {
                        allowedNodeTypes: ['start'],
                    },
                },
            ],
            defaultData: {
                nodeType: 'end',
                label: 'End',
            },
            constraints: {
                deletable: false,
            },
        },

        // Approval Node - Manual approval step
        approval: {
            type: 'approval',
            display: {
                label: 'Approval',
                description: 'Manual approval step',
            },
            metadata: {
                agent_id: 'approval',
            },
            style: {
                background: 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-sm',
                hover: 'hover:shadow-md hover:border-blue-500',
            },
            header: {
                icon: 'UserCheck',
                iconBackground: 'bg-blue-500',
                iconColor: 'text-white',
                textColor: 'text-blue-900 dark:text-blue-100',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'selectedUser',
                        valuePath: 'full_name',
                        label: 'Approver',
                        placeholder: 'Select a manual approver',
                        showIfEmpty: true,
                        className: 'text-blue-800 dark:text-blue-200',
                    },
                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        nodeType: {
                            type: 'string',
                            required: true,
                            default: 'approval',
                            label: 'Step Type',
                            ui: {
                                hidden: true,
                            },
                        },
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Approval',
                            label: 'Label',
                            description: 'The label displayed on the approval step',
                            validation: {
                                minLength: 3,
                                maxLength: 50,
                            },
                        },
                        selectedUser: {
                            type: 'user',
                            required: true,
                            default: undefined,
                            label: 'Approver',
                            description: 'Select the user who will approve',
                            ui: {
                                placeholder: 'Select approver...',
                            },
                            fetch: {
                                source: 'users',
                                displayField: 'full_name',
                                valueField: 'id',
                                storeFields: ['id', 'email', 'full_name'],
                            },
                        },
                    },
                },
            },
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Approval',
                        label: 'Label',
                        description: 'The label displayed on the approval step',
                    },
                    selectedUser: {
                        type: 'user',
                        required: true,
                        default: undefined,
                        label: 'Selected User',
                        description: 'The user selected for approval',
                        fetch: {
                            source: 'users',
                            displayField: 'full_name',
                            valueField: 'id',
                            storeFields: ['id', 'email', 'full_name'],
                        },
                    },
                },
            },
            handles: [
                {
                    id: 'approval-target',
                    type: 'target',
                    position: 'top',
                },
                {
                    id: 'approval-source',
                    type: 'source',
                    position: 'bottom',
                    connection: {
                        blockedNodeTypes: ['sequential', 'parallel'],
                    },
                },
            ],
            defaultData: {
                nodeType: 'approval',
                label: 'Manual Approver',
                selectedUser: undefined,
            },
        },

        // Auto Approval Node - Automatic approval
        autoApproval: {
            type: 'autoApproval',
            display: {
                label: 'Auto Approval',
                description: 'Automatic approval step',
            },
            metadata: {
                agent_id: 'autoApproval',
            },
            style: {
                background: 'bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-sm',
                hover: 'hover:shadow-md hover:border-orange-500',
            },
            header: {
                icon: 'GitBranch',
                iconBackground: 'bg-orange-500',
                iconColor: 'text-white',
                textColor: 'text-orange-900 dark:text-orange-100',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'amount',
                        label: 'Amount Threshold',
                        placeholder: 'No amount set',
                        showIfEmpty: true,
                        className: 'text-orange-800 dark:text-orange-200',
                    },
                    {
                        type: 'paragraph',
                        sourceField: 'label',
                        placeholder: 'Auto-approve if amount ≤ threshold',
                        showIfEmpty: true,
                        className: 'text-orange-600 dark:text-orange-400 text-xs',
                    },
                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        nodeType: {
                            type: 'string',
                            required: true,
                            default: 'autoApproval',
                            label: 'Step Type',
                            ui: { hidden: true },
                        },
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Auto Approval',
                            label: 'Label',
                            validation: { minLength: 3, maxLength: 50 },
                        },
                        amount: {
                            type: 'number',
                            required: true,
                            default: 0,
                            label: 'Amount Threshold',
                            description: 'Automatically approve if amount is below this',
                            validation: { min: 0 },
                        },
                    },
                },
            },
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Auto Approval',
                        label: 'Label',
                        description: 'The label displayed on the auto approval step',
                    },
                    amount: {
                        type: 'number',
                        required: true,
                        default: 0,
                        label: 'Amount Threshold',
                        description: 'The amount threshold for auto approval',
                    },
                },
            },
            handles: [
                {
                    id: 'autoApproval-target',
                    type: 'target',
                    position: 'top',
                    connection: {},
                },
                {
                    id: 'autoApproval-source',
                    type: 'source',
                    position: 'bottom',
                    connection: {
                        blockedNodeTypes: ['sequential', 'parallel'],
                    },
                },
            ],
            defaultData: {
                nodeType: 'autoApproval',
                label: 'Auto Approval',
                amount: 0,
            },
        },

        // Role Approval Node - Role-based approval with threshold
        roleApproval: {
            type: 'roleApproval',
            display: {
                label: 'Role Approval',
                description: 'Role-based approval with threshold',
            },
            metadata: {
                agent_id: 'roleApproval',
            },
            style: {
                background: 'bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950/30 dark:to-violet-950/30',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-sm',
                hover: 'hover:shadow-md hover:border-purple-500',
            },
            header: {
                icon: 'Shield',
                iconBackground: 'bg-purple-500',
                iconColor: 'text-white',
                textColor: 'text-purple-900 dark:text-purple-100',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'role',
                        label: 'Role',
                        placeholder: 'Select a role',
                        showIfEmpty: true,
                        className: 'text-purple-800 dark:text-purple-200',
                    },
                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        nodeType: {
                            type: 'string',
                            required: true,
                            default: 'roleApproval',
                            label: 'Step Type',
                            ui: { hidden: true },
                        },
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Role Approval',
                            label: 'Label',
                            validation: { minLength: 3, maxLength: 50 },
                        },
                        role: {
                            type: 'string',
                            required: true,
                            default: '',
                            label: 'Role',
                            description: 'Select the executive role for approval',
                            ui: {
                                widget: 'select',
                                placeholder: 'Select role...',
                                options: [
                                    { value: 'vp', label: 'VP' },
                                    { value: 'ceo', label: 'CEO' },
                                    { value: 'cfo', label: 'CFO' },
                                ],
                            },
                        },
                    },
                },
            },
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Role Approval',
                        label: 'Label',
                        description: 'The label displayed on the role approval step',
                    },
                    role: {
                        type: 'string',
                        required: true,
                        default: '',
                        label: 'Role',
                        description: 'The selected role for approval',
                    },
                    valueInLacs: {
                        type: 'number',
                        required: true,
                        default: 0,
                        label: 'Value in Lacs',
                        description: 'The threshold value in lakhs',
                    },
                },
            },
            handles: [
                {
                    id: 'roleApproval-target',
                    type: 'target',
                    position: 'top',
                },
                {
                    id: 'roleApproval-source',
                    type: 'source',
                    position: 'bottom',
                    connection: {
                        blockedNodeTypes: ['sequential', 'parallel'],
                    },
                },
            ],
            defaultData: {
                nodeType: 'roleApproval',
                label: 'Role Approval',
                role: '',
                valueInLacs: 0,
            },
        },

        // Email Notification Node
        emailNotification: {
            type: 'emailNotification',
            display: {
                label: 'Email Notification',
                description: 'Send email notification',
            },
            metadata: {
                agent_id: 'emailNotification',
            },
            style: {
                background: 'bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-sm',
                hover: 'hover:shadow-md hover:border-amber-500',
            },
            header: {
                icon: 'Mail',
                iconBackground: 'bg-amber-500',
                iconColor: 'text-white',
                textColor: 'text-amber-900 dark:text-amber-100',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'recipient',
                        label: 'To',
                        placeholder: 'No recipient',
                        showIfEmpty: true,
                        className: 'text-amber-800 dark:text-amber-200',
                    },
                    {
                        type: 'paragraph',
                        sourceField: 'message',
                        placeholder: 'No message',
                        showIfEmpty: true,
                        className: 'text-amber-700 dark:text-amber-300 italic',
                    },
                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        nodeType: {
                            type: 'string',
                            required: true,
                            default: 'emailNotification',
                            label: 'Step Type',
                            ui: { hidden: true },
                        },
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Email Notification',
                            label: 'Label',
                            validation: { minLength: 3, maxLength: 50 },
                        },
                        recipient: {
                            type: 'email',
                            required: true,
                            default: '',
                            label: 'Recipient',
                            description: 'Email address to send notification to',
                        },
                        message: {
                            type: 'string',
                            required: true,
                            default: '',
                            label: 'Message',
                            description: 'Email subject or message',
                            ui: { widget: 'textarea' },
                        },
                    },
                },
            },
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Email Notification',
                        label: 'Label',
                        description: 'The label displayed on the email notification step',
                    },
                    recipient: {
                        type: 'email',
                        required: true,
                        default: '',
                        label: 'Recipient',
                        description: 'The email recipient',
                    },
                    message: {
                        type: 'string',
                        required: true,
                        default: '',
                        label: 'Message',
                        description: 'The email message or subject',
                    },
                },
            },
            handles: [
                {
                    id: 'emailNotification-target',
                    type: 'target',
                    position: 'top',
                },
                {
                    id: 'emailNotification-source',
                    type: 'source',
                    position: 'bottom',
                    connection: {
                        blockedNodeTypes: ['sequential', 'parallel'],
                    },
                },
            ],
            defaultData: {
                nodeType: 'emailNotification',
                label: 'Email Notification',
                recipient: '',
                message: '',
            },
        },

        // Conditional Node - Dynamic branching logic
        conditional: {
            type: 'conditional',
            display: {
                label: 'Conditional',
                description: 'Conditional branching logic',
            },
            metadata: {
                agent_id: 'conditional',
            },
            style: {
                background: 'bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:to-amber-950/30',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-sm',
                hover: 'hover:shadow-md hover:border-yellow-500',
            },
            header: {
                icon: 'GitBranch',
                iconBackground: 'bg-yellow-500',
                iconColor: 'text-white',
                textColor: 'text-yellow-900 dark:text-yellow-100',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'field',
                        label: 'Field',
                        placeholder: 'Not configured',
                        className: 'text-yellow-800 dark:text-yellow-200',
                    },
                    {
                        type: 'keyValue',
                        sourceField: 'operator',
                        label: 'Operator',
                        className: 'text-yellow-800 dark:text-yellow-200',
                    },
                    {
                        type: 'keyValue',
                        sourceField: 'value',
                        label: 'Value',
                        className: 'text-yellow-800 dark:text-yellow-200',
                    },
                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        nodeType: {
                            type: 'string',
                            required: true,
                            default: 'conditional',
                            label: 'Step Type',
                            ui: { hidden: true },
                        },
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Conditional',
                            label: 'Label',
                            validation: { minLength: 3, maxLength: 50 },
                        },
                        field: {
                            type: 'string',
                            required: true,
                            default: '',
                            label: 'Field',
                            description: 'The field to evaluate',
                        },
                        operator: {
                            type: 'string',
                            required: true,
                            default: 'equals',
                            label: 'Operator',
                            description: 'Comparison operator',
                            ui: {
                                widget: 'select',
                                options: [
                                    { value: 'equals', label: 'Equals' },
                                    { value: 'notEquals', label: 'Not Equals' },
                                    { value: 'greaterThan', label: 'Greater Than' },
                                    { value: 'lessThan', label: 'Less Than' },
                                ],
                            },
                        },
                        value: {
                            type: 'string',
                            required: true,
                            default: '',
                            label: 'Value',
                            description: 'Value to compare against',
                        },
                        description: {
                            type: 'string',
                            required: false,
                            default: '',
                            label: 'Description',
                            description: 'Optional description',
                        },
                    },
                },
            },
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Conditional',
                        label: 'Label',
                        description: 'The label displayed on the conditional step',
                    },
                    field: {
                        type: 'string',
                        required: true,
                        default: '',
                        label: 'Field',
                        description: 'The field to evaluate',
                    },
                    operator: {
                        type: 'string',
                        required: true,
                        default: 'equals',
                        label: 'Operator',
                        description: 'The comparison operator',
                    },
                    value: {
                        type: 'string',
                        required: true,
                        default: '',
                        label: 'Value',
                        description: 'The value to compare against',
                    },
                    description: {
                        type: 'string',
                        required: false,
                        default: '',
                        label: 'Description',
                        description: 'Optional description of the condition',
                    },
                },
            },
            handles: [
                {
                    id: 'conditional-target',
                    type: 'target',
                    position: 'top',
                    connection: {},
                },
                {
                    id: 'conditional-source',
                    type: 'source',
                    position: 'bottom',
                    connection: {
                        blockedNodeTypes: ['sequential', 'parallel'],
                    },
                },
            ],
            defaultData: {
                nodeType: 'conditional',
                label: 'Conditional',
                field: '',
                operator: 'equals',
                value: '',
                description: '',
            },
        },
    },
};

// ============================================================================
// COMPONENT PROPS
// ============================================================================

interface CapexWorkflowViewProps {
    workflowId?: string;
    isEditable?: boolean;
    onSubmit?: () => void;
    onEdit?: () => void;
}

// ============================================================================
// MAIN VIEW COMPONENT
// ============================================================================

export const CapexWorkflowViewComponent = ({
    workflowId,
    isEditable = false,
    onSubmit,
    onEdit
}: CapexWorkflowViewProps) => {
    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const slug = params?.slug as string;
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');

    // Fetch workflow data if workflowId is provided
    const { data: workflowData, isLoading } = useFetchWorkflow({
        workflowId,
        enabled: !!workflowId,
    });

    // Initialize mutations
    const createMutation = useMutateCreateWorkflow();
    const updateMutation = useMutateUpdateWorkflow(workflowId || '');

    // Use fetched data or empty arrays
    const initialNodes: Node[] = workflowData?.nodes || [];
    const initialEdges: Edge[] = workflowData?.edges || [];

    // Handle workflow submission
    const handleSubmit = useCallback((nodes: Node[], edges: Edge[]) => {
        if (workflowId) {
            // Update existing workflow
            updateMutation.mutate(
                { nodes, edges },
                {
                    onSuccess: (response) => {
                        toast.success('Workflow updated successfully');
                        console.log('Workflow updated:', response.id);
                    },
                    onError: (error) => {
                        toast.error(`Failed to update workflow: ${error.message}`);
                    },
                }
            );
        } else {
            // Create new workflow
            createMutation.mutate(
                { nodes, edges },
                {
                    onSuccess: (response) => {
                        toast.success('Workflow created successfully');
                        console.log('Workflow created:', response.id);
                        // Optionally navigate to the new workflow
                        // router.push(`${prefix}/finance/capex/workflow?id=${response.id}`);
                    },
                    onError: (error) => {
                        toast.error(`Failed to create workflow: ${error.message}`);
                    },
                }
            );
        }
    }, [workflowId, createMutation, updateMutation]);

    if (isLoading) {
        return (
            <IQPanelView>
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
                <div className="flex items-center justify-center h-96">
                    <p className="text-muted-foreground">Loading workflow...</p>
                </div>
            </IQPanelView>
        );
    }

    return (
        <IQPanelView>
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

            <div className="h-[calc(50vh)]">
                <WorkflowBuilder
                    workflowSchemaConfig={CAPEX_WORKFLOW_SCHEMA}
                    initialNodes={initialNodes}
                    initialEdges={initialEdges}
                    workflowId={workflowId}
                    onSubmit={handleSubmit}
                />

            </div>
        </IQPanelView>
    );
};

// Export with permissions
export const CapexWorkflowView = exportWithPermissions(
    CapexWorkflowViewComponent,
    [PERMISSIONS.CAPEX_PROPOSAL.CREATE]
);

