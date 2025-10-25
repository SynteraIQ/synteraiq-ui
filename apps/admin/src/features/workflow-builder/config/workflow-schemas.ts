import { WorkflowSchema } from '../model/workflow-schema.types';
import { CAPEX_WORKFLOW_SCHEMA_CONFIG } from '@/app/demo/workflow/workflow-config';

/**
 * Get workflow schema configuration based on workflow type
 */
export function getSchemaForWorkflowType(workflowType: string): WorkflowSchema {
    switch (workflowType) {
        case 'capex_approval':
            return CAPEX_WORKFLOW_SCHEMA_CONFIG;
        case 'po_approval':
            // TODO: Create PO-specific schema
            return GENERIC_WORKFLOW_SCHEMA_CONFIG;
        case 'work_order':
            // TODO: Create work order schema
            return GENERIC_WORKFLOW_SCHEMA_CONFIG;
        case 'custom':
        default:
            return GENERIC_WORKFLOW_SCHEMA_CONFIG;
    }
}

/**
 * Generic workflow schema with basic step types
 * Suitable for custom workflows and as a base for other types
 */
export const GENERIC_WORKFLOW_SCHEMA_CONFIG: WorkflowSchema = {
    constraints: {
        draggable: false,
        deletable: true,
        canAdd: true,
        connectable: true,
        selectable: true,
        focusable: true,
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
        // Start Step
        start: {
            type: 'start',
            display: {
                label: 'Start',
                description: 'Entry point of the workflow',
                ignoreInCatalogue: true, // Don't show in palette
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
                },
            ],
            constraints: {
                deletable: false,
                canAdd: false,
            },
            defaultData: {
                nodeType: 'start',
                label: 'Start',
            },
        },

        // End Step
        end: {
            type: 'end',
            display: {
                label: 'End',
                description: 'Final step of the workflow',
                category: 'Flow Control',
            },
            style: {
                background: 'bg-gradient-to-br from-red-50 to-rose-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-lg',
                hover: 'hover:shadow-xl',
            },
            header: {
                icon: 'CircleStop',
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
                },
            ],
            constraints: {
                deletable: true,
                canAdd: true,
            },
            defaultData: {
                nodeType: 'end',
                label: 'End',
            },
        },

        // Sequential Group
        sequential: {
            type: 'sequential',
            display: {
                label: 'Sequential Group',
                description: 'Steps execute one after another',
                category: 'Flow Control',
            },
            header: {
                labelEditable: true,
            },
            constraints: {
                isGroup: true,
                allowedChildrenTypes: ['role', 'autoApproval', 'emailNotification'],
                blockedChildrenTypes: ['parallel', 'sequential'],
                deletable: true,
                canAdd: true,
            },
            handles: [
                {
                    id: 'sequential-target',
                    type: 'target',
                    position: 'top',
                },
                {
                    id: 'sequential-source',
                    type: 'source',
                    position: 'bottom',
                },
            ],
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Sequential Group',
                        label: 'Label',
                    },
                },
            },
            defaultData: {
                nodeType: 'sequential',
                label: 'Sequential Group',
            },
        },

        // Parallel Group
        parallel: {
            type: 'parallel',
            display: {
                label: 'Parallel Group',
                description: 'Steps execute simultaneously',
                category: 'Flow Control',
            },
            header: {
                labelEditable: true,
            },
            constraints: {
                isGroup: true,
                blockedChildrenTypes: ['parallel', 'sequential'],
                deletable: true,
                canAdd: true,
            },
            handles: [
                {
                    id: 'parallel-target',
                    type: 'target',
                    position: 'top',
                },
                {
                    id: 'parallel-source',
                    type: 'source',
                    position: 'bottom',
                },
            ],
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Parallel Group',
                        label: 'Label',
                    },
                },
            },
            defaultData: {
                nodeType: 'parallel',
                label: 'Parallel Group',
            },
        },

        // Role Approval Step
        role: {
            type: 'role',
            display: {
                label: 'Role Approval',
                description: 'Requires approval from a specific role',
                category: 'Approval Steps',
            },
            style: {
                background: 'bg-gradient-to-br from-purple-50 to-indigo-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-md',
                hover: 'hover:shadow-lg',
            },
            header: {
                icon: 'UserCheck',
                iconBackground: 'bg-gradient-to-br from-purple-500 to-indigo-600',
                iconColor: 'text-white',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'selectedRole',
                        label: 'Role',
                        placeholder: 'Select a role',
                        showIfEmpty: true,
                        valuePath: 'name',
                    },
                ],
            },
            handles: [
                {
                    id: 'role-target',
                    type: 'target',
                    position: 'top',
                },
                {
                    id: 'role-source',
                    type: 'source',
                    position: 'bottom',
                },
            ],
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        label: 'Step Label',
                        default: 'Role Approval',
                    },
                    selectedRole: {
                        type: 'object',
                        required: true,
                        label: 'Select Role',
                        description: 'Choose the role that needs to approve',
                    },
                },
            },
            constraints: {
                deletable: true,
                canAdd: false,
            },
            defaultData: {
                nodeType: 'role',
                label: 'Role Approval',
            },
        },

        // Email Notification Step
        emailNotification: {
            type: 'emailNotification',
            display: {
                label: 'Email Notification',
                description: 'Send email to users',
                category: 'Notification Steps',
            },
            style: {
                background: 'bg-gradient-to-br from-blue-50 to-cyan-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-md',
                hover: 'hover:shadow-lg',
            },
            header: {
                icon: 'Mail',
                iconBackground: 'bg-gradient-to-br from-blue-500 to-cyan-600',
                iconColor: 'text-white',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'emailSubject',
                        label: 'Subject',
                        placeholder: 'Email subject',
                        showIfEmpty: true,
                    },
                ],
            },
            handles: [
                {
                    id: 'email-target',
                    type: 'target',
                    position: 'top',
                },
                {
                    id: 'email-source',
                    type: 'source',
                    position: 'bottom',
                },
            ],
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        label: 'Step Label',
                        default: 'Email Notification',
                    },
                    emailSubject: {
                        type: 'string',
                        required: true,
                        label: 'Email Subject',
                    },
                    emailBody: {
                        type: 'string',
                        required: false,
                        label: 'Email Body',
                    },
                },
            },
            constraints: {
                deletable: true,
                canAdd: false,
            },
            defaultData: {
                nodeType: 'emailNotification',
                label: 'Email Notification',
            },
        },
    },
};
