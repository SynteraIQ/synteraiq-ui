import { WorkflowSchema } from '../model/workflow-schema.types';
import { WorkflowStatus } from '@/src/features/shared/workflow/model/types';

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
    categoryMetadata: {
        'triggers': {
            label: 'Triggers',
            description: 'Choose when your workflow starts',
            icon: 'Zap',
            order: 0,
        },
        'approval': {
            label: 'Approvals',
            description: 'Add approval steps and require sign-offs',
            icon: 'UserCheck',
            order: 1,
        },
        'notification': {
            label: 'Notifications',
            description: 'Send emails and alerts to users',
            icon: 'Mail',
            order: 2,
        },
        'flow': {
            label: 'Flow Control',
            description: 'Organize and group workflow steps',
            icon: 'GitBranch',
            order: 3,
        },
    },
    constraints: {
        draggable: false,
        deletable: "if-disconnected",
        canAdd: true,
        canDuplicate: true,
        connectable: true,
        selectable: true,
        focusable: true,
    },
    layout: {
        defaultVerticalOffset: 100,
        defaultNodeSize: {
            width: 300,
            height: 120,
        },
        defaultGroupSize: {
            width: 500,
            height: 150,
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
        group: {
            type: 'group',
            display: {
                label: 'Group',
                description: 'Group of steps',
                category: 'flow',
                ignoreInCatalogue: true,
                emptyStateMessage: 'Click the + button above to add steps',
            },
            header: {
                labelEditable: true,
            },
            constraints: {
                isGroup: true,
                blockedChildrenTypes: ['group'],
                deletable: "true",
                canAdd: true,
                selectable: false,
                focusable: false,
            },
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Group',
                        label: 'Label',
                    },
                },
            },
            defaultData: {
                nodeType: 'group',
                label: 'Group',
            },
        },

        // Approval Step
        approval: {
            type: 'approval',
            display: {
                label: 'Approval',
                description: 'Requires approval to proceed',
                category: 'approval',
            },
            style: {
                background: 'bg-gradient-to-br from-amber-50 to-orange-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-md',
                hover: 'hover:shadow-lg',
            },
            header: {
                icon: 'CheckCircle',
                iconBackground: 'bg-gradient-to-br from-amber-500 to-orange-600',
                iconColor: 'text-white',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'badge',
                        sourceField: 'approverSelection',
                        placeholder: '⚠️ Configuration Required',
                        showIfEmpty: false,
                        className: 'bg-amber-100/50 text-amber-700 font-medium text-xs',
                        valueFormatter: (value: any, nodeData: any) => {
                            const selection = nodeData?.approverSelection || value;

                            // Check if properly configured
                            if (selection === 'roles') {
                                const roles = nodeData?.approverRoles;
                                if (!Array.isArray(roles) || roles.length === 0) {
                                    return '⚠️ No approvers configured';
                                }
                            } else if (selection === 'users') {
                                const users = nodeData?.approverUsers;
                                if (!Array.isArray(users) || users.length === 0) {
                                    return '⚠️ No approvers configured';
                                }
                            }

                            // Return null to hide badge when configured
                            return null;
                        },
                    },
                    {
                        type: 'keyValue',
                        sourceField: 'approvalType',
                        label: 'Strategy',
                        placeholder: 'Select strategy',
                        showIfEmpty: true,
                        valueFormatter: (value: any) => {
                            const options: Record<string, string> = {
                                'any': 'Any One',
                                'all': 'Unanimous',
                                'majority': 'Majority',
                            };
                            return options[value] || value;
                        },
                    },
                    {
                        type: 'keyValue',
                        sourceField: 'approverSelection',
                        label: 'Approvers',
                        placeholder: 'Not configured',
                        showIfEmpty: true,
                        valueFormatter: (value: any, nodeData: any) => {
                            const selection = nodeData?.approverSelection || value;

                            if (selection === 'roles') {
                                const roles = nodeData?.approverRoles;
                                if (Array.isArray(roles) && roles.length > 0) {
                                    // Show first role name if available, or count
                                    const firstName = roles[0]?.name || roles[0];
                                    if (roles.length === 1) {
                                        return firstName;
                                    }
                                    return `${firstName} +${roles.length - 1} more`;
                                }
                                return 'No roles selected';
                            }

                            if (selection === 'users') {
                                const users = nodeData?.approverUsers;
                                if (Array.isArray(users) && users.length > 0) {
                                    // Show first user email if available, or count
                                    const firstEmail = users[0]?.email || users[0];
                                    if (users.length === 1) {
                                        return firstEmail;
                                    }
                                    return `${firstEmail} +${users.length - 1} more`;
                                }
                                return 'No users selected';
                            }

                            return 'Not configured';
                        },
                    },
                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        label: {
                            type: 'string',
                            required: true,
                            label: 'Step Label',
                            default: 'Approval',
                        },
                        approvalType: {
                            type: 'select',
                            required: true,
                            label: 'Approval Strategy',
                            description: 'How many approvers must approve for this step to proceed?',
                            default: 'any',
                            options: [
                                { value: 'any', label: 'Any One Approver' },
                                { value: 'all', label: 'All Approvers Must Approve (Unanimous)' },
                                { value: 'majority', label: 'Majority Must Approve (>50%)' },
                            ],
                        },
                        approverSelection: {
                            type: 'radio',
                            required: false,
                            label: 'Assign Approvers By',
                            description: 'Choose how to assign approvers',
                            default: 'roles',
                            options: [
                                { value: 'roles', label: 'Business Roles' },
                                { value: 'users', label: 'Specific Users' },
                            ],
                        },
                        approverRoles: {
                            type: 'multiselect',
                            required: false,
                            label: 'Approver Roles',
                            description: 'Select one or more business roles that can approve',
                            fetch: {
                                source: 'businessRoles',
                                displayField: 'name',
                                valueField: 'id',
                                storeFields: ['id', 'name', 'code'],
                            },
                            ui: {
                                visibleWhen: {
                                    field: 'approverSelection',
                                    value: 'roles',
                                },
                            },
                        },
                        approverUsers: {
                            type: 'multiselect',
                            required: false,
                            label: 'Approver Users',
                            description: 'Select specific users who can approve',
                            fetch: {
                                source: 'users',
                                displayField: 'email',
                                valueField: 'id',
                                storeFields: ['id', 'email', 'name'],
                            },
                            ui: {
                                visibleWhen: {
                                    field: 'approverSelection',
                                    value: 'users',
                                },
                            },
                        },
                    },
                },
            },
            constraints: {
                deletable: "true",
                canAdd: true,
            },
            conditionals: {
                allowMultipleAnds: true,
                allowMultipleOrs: true,
                allowDynamicConditions: true,
                fields: [
                    {
                        key: 'budget_value',
                        label: 'Budget Value',
                        type: 'number',
                        min: 0,
                        conditions: ['greater_than', 'less_than', 'equals', 'greater_than_or_equal', 'less_than_or_equal'],
                    },
                    {
                        key: 'urgency',
                        label: 'Urgency Level',
                        type: 'select',
                        conditions: ['equals', 'not_equals'],
                    },
                ],
            },
            defaultData: {
                nodeType: 'approval',
                label: 'Approval',
                approvalType: 'any',
                approverSelection: 'roles',
                approverRoles: [],
                approverUsers: [],
            },
            executionStatusMapping: {
                [WorkflowStatus.COMPLETED]: {
                    label: 'Approved',
                    variant: 'completed',
                    icon: 'CheckCircle',
                    tooltip: 'Approval completed'
                },
                [WorkflowStatus.FAILED]: {
                    label: 'Rejected',
                    variant: 'failed',
                    icon: 'XCircle',
                    tooltip: 'Approval rejected'
                },
                [WorkflowStatus.RUNNING]: {
                    label: 'Under Review',
                    variant: 'in_progress',
                    icon: 'Clock',
                    tooltip: 'Approval in progress'
                },
                [WorkflowStatus.PENDING]: {
                    label: 'Awaiting Approval',
                    variant: 'pending',
                    icon: 'Clock',
                    tooltip: 'Pending approval'
                }
            },
        },

        // Email Notification Step
        emailNotification: {
            type: 'emailNotification',
            display: {
                label: 'Email Notification',
                description: 'Send email to users',
                category: 'notification',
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
                deletable: "true",
                canAdd: true,
            },
            defaultData: {
                nodeType: 'emailNotification',
                label: 'Email Notification',
            },
        },

        // ========================================
        // TRIGGER NODES
        // ========================================

        // Manual Trigger
        manualTrigger: {
            type: 'manualTrigger',
            display: {
                label: 'Manual Trigger',
                description: 'Manually trigger workflow execution',
                category: 'triggers',
            },
            style: {
                background: 'bg-gradient-to-br from-indigo-50 to-purple-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-lg',
                hover: 'hover:shadow-xl',
            },
            header: {
                icon: 'Hand',
                iconBackground: 'bg-gradient-to-br from-indigo-500 to-purple-600',
                iconColor: 'text-white',
                textColor: 'text-indigo-900',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'badge',
                        sourceField: 'label',
                        placeholder: 'Manual Trigger',
                        showIfEmpty: true,
                        className: 'bg-indigo-100/50 text-indigo-700 font-medium',
                    },
                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Manual Trigger',
                            label: 'Label',
                            description: 'The label displayed on the trigger',
                        },
                    },
                },
            },
            constraints: {
                deletable: "if-disconnected",
                canAdd: true,
                canDuplicate: false,
            },
            conditionals: {
                allowMultipleAnds: true,
                allowMultipleOrs: true,
                allowDynamicConditions: true,
                // fields omitted - only dynamic conditions allowed
            },
            defaultData: {
                nodeType: 'manualTrigger',
                label: 'Manual Trigger',
            },
        },

        // Events Trigger
        eventsTrigger: {
            type: 'eventsTrigger',
            display: {
                label: 'Events Trigger',
                description: 'Trigger workflow on specific events',
                category: 'triggers',
            },
            style: {
                background: 'bg-gradient-to-br from-violet-50 to-purple-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-lg',
                hover: 'hover:shadow-xl',
            },
            header: {
                icon: 'Zap',
                iconBackground: 'bg-gradient-to-br from-violet-500 to-purple-600',
                iconColor: 'text-white',
                textColor: 'text-violet-900',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'entity',
                        label: 'Entity',
                        placeholder: 'Select entity',
                        showIfEmpty: true,
                        valueFormatter: (value: any) => {
                            const options: Record<string, string> = {
                                'proposal': 'Proposal',
                                'document': 'Document',
                            };
                            return options[value] || value;
                        },
                    },
                    {
                        type: 'keyValue',
                        sourceField: 'proposalEvent',
                        label: 'Event',
                        placeholder: 'Select event',
                        showIfEmpty: true,
                        valueFormatter: (value: any, nodeData: any) => {
                            // Get event from the appropriate field based on entity
                            const eventValue = nodeData?.proposalEvent || nodeData?.documentEvent || value;
                            const options: Record<string, string> = {
                                'create': 'Create',
                                'upload': 'Upload',
                                'delete': 'Delete',
                                'submit': 'Submit',
                            };
                            return options[eventValue] || eventValue;
                        },
                    },
                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Events Trigger',
                            label: 'Label',
                            description: 'The label displayed on the trigger',
                        },
                        entity: {
                            type: 'select',
                            required: true,
                            label: 'Entity',
                            description: 'The entity type to monitor',
                            options: [
                                { value: 'proposal', label: 'Proposal' },
                                { value: 'document', label: 'Document' },
                            ],
                        },
                        proposalEvent: {
                            type: 'select',
                            required: false,
                            label: 'Event',
                            description: 'The event that triggers the workflow',
                            options: [
                                { value: 'create', label: 'Create' },
                                { value: 'upload', label: 'Upload' },
                                { value: 'delete', label: 'Delete' },
                                { value: 'submit', label: 'Submit' },
                            ],
                            ui: {
                                visibleWhen: {
                                    field: 'entity',
                                    value: 'proposal',
                                },
                            },
                        },
                        documentEvent: {
                            type: 'select',
                            required: false,
                            label: 'Event',
                            description: 'The event that triggers the workflow',
                            options: [
                                { value: 'upload', label: 'Upload' },
                            ],
                            ui: {
                                visibleWhen: {
                                    field: 'entity',
                                    value: 'document',
                                },
                            },
                        },
                    },
                },
            },
            constraints: {
                deletable: "if-disconnected",
                canAdd: true,
                canDuplicate: false,
            },
            conditionals: {
                allowMultipleAnds: true,
                allowMultipleOrs: true,
                allowDynamicConditions: true,
                // fields omitted - only dynamic conditions allowed
            },
            defaultData: {
                nodeType: 'eventsTrigger',
                label: 'Events Trigger',
                entity: '',
            },
        },

        // Scheduled Execution Trigger
        scheduledTrigger: {
            type: 'scheduledTrigger',
            display: {
                label: 'Scheduled Execution',
                description: 'Run workflow on a schedule',
                category: 'triggers',
            },
            style: {
                background: 'bg-gradient-to-br from-blue-50 to-indigo-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-lg',
                hover: 'hover:shadow-xl',
            },
            header: {
                icon: 'Clock',
                iconBackground: 'bg-gradient-to-br from-blue-500 to-indigo-600',
                iconColor: 'text-white',
                textColor: 'text-blue-900',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'scheduleType',
                        label: 'Schedule',
                        placeholder: 'Not configured',
                        showIfEmpty: true,
                        valueFormatter: (value: any, nodeData: any) => {
                            const scheduleType = nodeData?.scheduleType || value;

                            if (scheduleType === 'recurring') {
                                const pattern = nodeData?.recurringPattern;
                                const time = nodeData?.recurringTime;
                                if (pattern && time) {
                                    const patternLabels: Record<string, string> = {
                                        'daily': 'Daily',
                                        'weekly': 'Weekly',
                                        'monthly': 'Monthly',
                                    };
                                    return `${patternLabels[pattern] || pattern} at ${time}`;
                                }
                                return 'Recurring (not configured)';
                            }

                            if (scheduleType === 'specific-date') {
                                const date = nodeData?.specificDate;
                                const time = nodeData?.specificTime;
                                if (date && time) {
                                    const formattedDate = new Date(date).toLocaleDateString();
                                    return `${formattedDate} at ${time}`;
                                }
                                return 'Specific date (not configured)';
                            }

                            if (scheduleType === 'cron') {
                                const cronExpr = nodeData?.cronExpression;
                                if (cronExpr) {
                                    return cronExpr;
                                }
                                return 'Cron (not configured)';
                            }

                            return 'Not configured';
                        },
                    },
                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Scheduled Execution',
                            label: 'Label',
                            description: 'The label displayed on the trigger',
                        },
                        scheduleType: {
                            type: 'radio',
                            required: true,
                            label: 'Schedule Type',
                            description: 'Choose between recurring or specific date',
                            options: [
                                { value: 'recurring', label: 'Recurring Schedule' },
                                { value: 'specific-date', label: 'Specific Date & Time' },
                                { value: 'cron', label: 'Cron Expression' },
                            ],
                        },
                        recurringPattern: {
                            type: 'select',
                            required: false,
                            label: 'Recurrence Pattern',
                            description: 'How often should the workflow run?',
                            options: [
                                { value: 'daily', label: 'Daily' },
                                { value: 'weekly', label: 'Weekly' },
                                { value: 'monthly', label: 'Monthly' },
                            ],
                            ui: {
                                visibleWhen: {
                                    field: 'scheduleType',
                                    value: 'recurring',
                                },
                            },
                        },
                        recurringTime: {
                            type: 'time',
                            required: false,
                            label: 'Time',
                            description: 'What time should it run?',
                            ui: {
                                visibleWhen: {
                                    field: 'scheduleType',
                                    value: 'recurring',
                                },
                            },
                        },
                        specificDate: {
                            type: 'date',
                            required: false,
                            label: 'Date',
                            description: 'Select the date to run the workflow',
                            ui: {
                                visibleWhen: {
                                    field: 'scheduleType',
                                    value: 'specific-date',
                                },
                            },
                        },
                        specificTime: {
                            type: 'time',
                            required: false,
                            label: 'Time',
                            description: 'What time should it run?',
                            ui: {
                                visibleWhen: {
                                    field: 'scheduleType',
                                    value: 'specific-date',
                                },
                            },
                        },
                        cronExpression: {
                            type: 'string',
                            required: false,
                            label: 'Cron Expression',
                            description: 'Enter a cron expression (e.g., "0 9 * * 1-5" for weekdays at 9 AM)',
                            ui: {
                                visibleWhen: {
                                    field: 'scheduleType',
                                    value: 'cron',
                                },
                                placeholder: '0 9 * * *',
                            },
                        },
                    },
                },
            },
            constraints: {
                deletable: "if-disconnected",
                canAdd: true,
                canDuplicate: false,
            },
            conditionals: {
                allowMultipleAnds: true,
                allowMultipleOrs: true,
                allowDynamicConditions: true,
                // fields omitted - only dynamic conditions allowed
            },
            defaultData: {
                nodeType: 'scheduledTrigger',
                label: 'Scheduled Execution',
            },
        },

        // Webhook Trigger
        webhookTrigger: {
            type: 'webhookTrigger',
            display: {
                label: 'Webhook Trigger',
                description: 'Trigger workflow via webhook',
                category: 'triggers',
            },
            style: {
                background: 'bg-gradient-to-br from-cyan-50 to-blue-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-lg',
                hover: 'hover:shadow-xl',
            },
            header: {
                icon: 'Webhook',
                iconBackground: 'bg-gradient-to-br from-cyan-500 to-blue-600',
                iconColor: 'text-white',
                textColor: 'text-cyan-900',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'url',
                        label: 'URL',
                        placeholder: 'Not configured',
                        showIfEmpty: true,
                    },
                    {
                        type: 'keyValue',
                        sourceField: 'method',
                        label: 'Method',
                        placeholder: 'GET',
                        showIfEmpty: true,
                    },
                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Webhook Trigger',
                            label: 'Label',
                            description: 'The label displayed on the trigger',
                        },
                        url: {
                            type: 'url',
                            required: true,
                            label: 'Webhook URL',
                            description: 'The URL to call for the webhook',
                            ui: {
                                placeholder: 'https://api.example.com/webhook',
                            },
                        },
                        method: {
                            type: 'select',
                            required: true,
                            label: 'HTTP Method',
                            description: 'The HTTP method to use',
                            options: [
                                { value: 'GET', label: 'GET' },
                                { value: 'POST', label: 'POST' },
                                { value: 'PUT', label: 'PUT' },
                                { value: 'PATCH', label: 'PATCH' },
                                { value: 'DELETE', label: 'DELETE' },
                            ],
                        },
                        params: {
                            type: 'json',
                            required: false,
                            label: 'URL Parameters',
                            description: 'Optional query parameters as JSON',
                            ui: {
                                placeholder: '{"key": "value"}',
                            },
                        },
                        body: {
                            type: 'json',
                            required: false,
                            label: 'Request Body',
                            description: 'Optional request body as JSON',
                            ui: {
                                placeholder: '{"data": "value"}',
                            },
                        },
                    },
                },
            },
            constraints: {
                deletable: "if-disconnected",
                canAdd: true,
                canDuplicate: false,
            },
            conditionals: {
                allowMultipleAnds: true,
                allowMultipleOrs: true,
                allowDynamicConditions: true,
                // fields omitted - only dynamic conditions allowed
            },
            defaultData: {
                nodeType: 'webhookTrigger',
                label: 'Webhook Trigger',
            },
        },
    },
};

export const CAPEX_WORKFLOW_SCHEMA_CONFIG: WorkflowSchema = {
    categoryMetadata: {
        'triggers': {
            label: 'Triggers',
            description: 'Choose when your workflow starts',
            icon: 'Zap',
            order: 0,
        },
        'approval': {
            label: 'Approvals',
            description: 'Add approval steps and require sign-offs',
            icon: 'UserCheck',
            order: 1,
        },
        'notification': {
            label: 'Notifications',
            description: 'Send emails and alerts to users',
            icon: 'Mail',
            order: 2,
        },
        'flow': {
            label: 'Flow Control',
            description: 'Organize and group workflow steps',
            icon: 'GitBranch',
            order: 3,
        },
    },
    constraints: {
        draggable: false,
        deletable: "if-disconnected",
        canAdd: true,
        canDuplicate: true,
        connectable: true,
        selectable: true,
        focusable: true,
    },
    layout: {
        defaultVerticalOffset: 100,
        defaultNodeSize: {
            width: 300,
            height: 120,
        },
        defaultGroupSize: {
            width: 500,
            height: 150,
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
        group: {
            type: 'group',
            display: {
                label: 'Group',
                description: 'Group of steps',
                category: 'flow',
                ignoreInCatalogue: true,
                emptyStateMessage: 'Click the + button above to add steps',
            },
            header: {
                labelEditable: true,
            },
            constraints: {
                isGroup: true,
                blockedChildrenTypes: ['group'],
                deletable: "true",
                canAdd: true,
                selectable: false,
                focusable: false,
            },
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Group',
                        label: 'Label',
                    },
                },
            },
            defaultData: {
                nodeType: 'group',
                label: 'Group',
            },
        },

        // Approval Step
        approval: {
            type: 'approval',
            display: {
                label: 'Approval',
                description: 'Requires approval to proceed',
                category: 'approval',
            },
            style: {
                background: 'bg-gradient-to-br from-amber-50 to-orange-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-md',
                hover: 'hover:shadow-lg',
            },
            header: {
                icon: 'CheckCircle',
                iconBackground: 'bg-gradient-to-br from-amber-500 to-orange-600',
                iconColor: 'text-white',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'badge',
                        sourceField: 'approverSelection',
                        placeholder: '⚠️ Configuration Required',
                        showIfEmpty: false,
                        className: 'bg-amber-100/50 text-amber-700 font-medium text-xs',
                        valueFormatter: (value: any, nodeData: any) => {
                            const selection = nodeData?.approverSelection || value;

                            // Check if properly configured
                            if (selection === 'roles') {
                                const roles = nodeData?.approverRoles;
                                if (!Array.isArray(roles) || roles.length === 0) {
                                    return '⚠️ No approvers configured';
                                }
                            } else if (selection === 'users') {
                                const users = nodeData?.approverUsers;
                                if (!Array.isArray(users) || users.length === 0) {
                                    return '⚠️ No approvers configured';
                                }
                            }

                            // Return null to hide badge when configured
                            return null;
                        },
                    },
                    {
                        type: 'keyValue',
                        sourceField: 'approvalType',
                        label: 'Strategy',
                        placeholder: 'Select strategy',
                        showIfEmpty: true,
                        valueFormatter: (value: any) => {
                            const options: Record<string, string> = {
                                'any': 'Any One',
                                'all': 'Unanimous',
                                'majority': 'Majority',
                            };
                            return options[value] || value;
                        },
                    },
                    {
                        type: 'keyValue',
                        sourceField: 'approverSelection',
                        label: 'Approvers',
                        placeholder: 'Not configured',
                        showIfEmpty: true,
                        valueFormatter: (value: any, nodeData: any) => {
                            const selection = nodeData?.approverSelection || value;

                            if (selection === 'roles') {
                                const roles = nodeData?.approverRoles;
                                if (Array.isArray(roles) && roles.length > 0) {
                                    // Show first role name if available, or count
                                    const firstName = roles[0]?.name || roles[0];
                                    if (roles.length === 1) {
                                        return firstName;
                                    }
                                    return `${firstName} +${roles.length - 1} more`;
                                }
                                return 'No roles selected';
                            }

                            if (selection === 'users') {
                                const users = nodeData?.approverUsers;
                                if (Array.isArray(users) && users.length > 0) {
                                    // Show first user email if available, or count
                                    const firstEmail = users[0]?.email || users[0];
                                    if (users.length === 1) {
                                        return firstEmail;
                                    }
                                    return `${firstEmail} +${users.length - 1} more`;
                                }
                                return 'No users selected';
                            }

                            return 'Not configured';
                        },
                    },
                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        label: {
                            type: 'string',
                            required: true,
                            label: 'Step Label',
                            default: 'Approval',
                        },
                        approvalType: {
                            type: 'select',
                            required: true,
                            label: 'Approval Strategy',
                            description: 'How many approvers must approve for this step to proceed?',
                            default: 'any',
                            options: [
                                { value: 'any', label: 'Any One Approver' },
                                { value: 'all', label: 'All Approvers Must Approve (Unanimous)' },
                                { value: 'majority', label: 'Majority Must Approve (>50%)' },
                            ],
                        },
                        approverSelection: {
                            type: 'radio',
                            required: false,
                            label: 'Assign Approvers By',
                            description: 'Choose how to assign approvers',
                            default: 'roles',
                            options: [
                                { value: 'roles', label: 'Business Roles' },
                                { value: 'users', label: 'Specific Users' },
                            ],
                        },
                        approverRoles: {
                            type: 'multiselect',
                            required: false,
                            label: 'Approver Roles',
                            description: 'Select one or more business roles that can approve',
                            fetch: {
                                source: 'businessRoles',
                                displayField: 'name',
                                valueField: 'id',
                                storeFields: ['id', 'name', 'code'],
                            },
                            ui: {
                                visibleWhen: {
                                    field: 'approverSelection',
                                    value: 'roles',
                                },
                            },
                        },
                        approverUsers: {
                            type: 'multiselect',
                            required: false,
                            label: 'Approver Users',
                            description: 'Select specific users who can approve',
                            fetch: {
                                source: 'users',
                                displayField: 'email',
                                valueField: 'id',
                                storeFields: ['id', 'email', 'name'],
                            },
                            ui: {
                                visibleWhen: {
                                    field: 'approverSelection',
                                    value: 'users',
                                },
                            },
                        },
                    },
                },
            },
            constraints: {
                deletable: "true",
                canAdd: true,
            },
            conditionals: {
                allowMultipleAnds: true,
                allowMultipleOrs: true,
                allowDynamicConditions: true,
                fields: [
                    {
                        key: 'budget_value',
                        label: 'Budget Value',
                        type: 'number',
                        min: 0,
                        conditions: ['greater_than', 'less_than', 'equals', 'greater_than_or_equal', 'less_than_or_equal'],
                    },
                    {
                        key: 'urgency',
                        label: 'Urgency Level',
                        type: 'select',
                        conditions: ['equals', 'not_equals'],
                    },
                ],
            },
            defaultData: {
                nodeType: 'approval',
                label: 'Approval',
                approvalType: 'any',
                approverSelection: 'roles',
                approverRoles: [],
                approverUsers: [],
            },
            executionStatusMapping: {
                [WorkflowStatus.COMPLETED]: {
                    label: 'Approved',
                    variant: 'completed',
                    icon: 'CheckCircle',
                    tooltip: 'Approval completed'
                },
                [WorkflowStatus.FAILED]: {
                    label: 'Rejected',
                    variant: 'failed',
                    icon: 'XCircle',
                    tooltip: 'Approval rejected'
                },
                [WorkflowStatus.RUNNING]: {
                    label: 'Under Review',
                    variant: 'in_progress',
                    icon: 'Clock',
                    tooltip: 'Approval in progress'
                },
                [WorkflowStatus.PENDING]: {
                    label: 'Awaiting Approval',
                    variant: 'pending',
                    icon: 'Clock',
                    tooltip: 'Pending approval'
                }
            },
        },

        // Email Notification Step
        emailNotification: {
            type: 'emailNotification',
            display: {
                label: 'Email Notification',
                description: 'Send email to users',
                category: 'notification',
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
                deletable: "true",
                canAdd: true,
            },
            defaultData: {
                nodeType: 'emailNotification',
                label: 'Email Notification',
            },
        },

        // ========================================
        // TRIGGER NODES
        // ========================================


        // Events Trigger
        eventsTrigger: {
            type: 'eventsTrigger',
            display: {
                label: 'Events Trigger',
                description: 'Trigger workflow on specific events',
                category: 'triggers',
            },
            style: {
                background: 'bg-gradient-to-br from-violet-50 to-purple-50',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-lg',
                hover: 'hover:shadow-xl',
            },
            header: {
                icon: 'Zap',
                iconBackground: 'bg-gradient-to-br from-violet-500 to-purple-600',
                iconColor: 'text-white',
                textColor: 'text-violet-900',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'entity',
                        label: 'Entity',
                        placeholder: 'Select entity',
                        showIfEmpty: true,
                        valueFormatter: (value: any) => {
                            const options: Record<string, string> = {
                                'proposal': 'Proposal',
                            };
                            return options[value] || value;
                        },
                    }

                ],
            },
            config: {
                dataSchema: {
                    fields: {
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Events Trigger',
                            label: 'Label',
                            description: 'The label displayed on the trigger',
                        },
                        entity: {
                            type: 'select',
                            required: true,
                            label: 'Entity',
                            description: 'The entity type to monitor',
                            options: [
                                { value: 'proposal', label: 'Proposal' },
                            ],
                        }
                    },
                },
            },
            constraints: {
                deletable: "if-disconnected",
                canAdd: true,
                canDuplicate: false,
            },
            conditionals: {
                allowMultipleAnds: true,
                allowMultipleOrs: true,
                allowDynamicConditions: true,
                // fields omitted - only dynamic conditions allowed
            },
            defaultData: {
                nodeType: 'eventsTrigger',
                label: 'Events Trigger',
                entity: '',
            },
        },

    },
};