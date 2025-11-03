/**
 * CapEx Workflow Configuration
 *
 * Contains the workflow schema and default workflow data for CapEx proposals.
 * Separated from the page component to allow imports without violating Next.js page constraints.
 */

import { WorkflowSchema } from '@/src/features/shared/workflow-builder/model/workflow-schema.types';
import type { Node, Edge } from '@xyflow/react';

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
    },
    constraints: {
        draggable: false,
        deletable: "false",
        canAdd: false
    },
    validation: {
        entryPoints: ['start'],
    },
    layout: {
        defaultVerticalOffset: 100,
        defaultNodeSize: {
            width: 300,
            height: 100,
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
                input: {
                    trigger_event: 'proposal.submitted',
                },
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
                deletable: "false",
                canAdd: true,
                allowedSourceTypes: ['group'],
            },
            defaultData: {
                nodeType: 'start',
                label: 'On Proposal Submit',
            },
        },

        group: {
            type: 'group',
            display: {
                label: 'Group',
                description: 'Steps that execute one after another',
                emptyStateMessage: 'Add steps that will execute one after another',
            },
            metadata: {
                agent_id: 'group',
            },
            header: {
                labelEditable: true,
            },
            constraints: {
                isGroup: true,
                blockedChildrenTypes: ['group'],
                canAdd: true,
            },
            dataSchema: {
                fields: {
                    label: {
                        type: 'string',
                        required: true,
                        default: 'Group',
                        label: 'Label',
                        description: 'The label displayed on the group',
                    },
                },
            },
            defaultData: {
                label: 'Group',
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
                "agent": {
                    "agent_id": "approval"
                }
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
            constraints: {
                deletable: "true",
                canAdd: true,
                blockedSourceTypes: ['group'],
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
            defaultData: {
                nodeType: 'approval',
                label: 'Manual Approver',
                selectedUser: undefined,
            },
        },
        // Role Node - Approval by Role step
        role: {
            type: 'role',
            display: {
                label: 'Approval by Role',
                description: 'Assign to role',
            },
            metadata: {
                "agent": {
                    "agent_id": "approval"
                }
            },
            style: {
                background: 'bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950/30 dark:to-violet-950/30',
                borderRadius: 'rounded-lg',
                shadow: 'shadow-sm',
                hover: 'hover:shadow-md hover:border-purple-500',
            },
            header: {
                icon: 'Users',
                iconBackground: 'bg-purple-500',
                iconColor: 'text-white',
                textColor: 'text-purple-900 dark:text-purple-100',
            },
            content: {
                type: 'dynamic',
                fields: [
                    {
                        type: 'keyValue',
                        sourceField: 'selectedRole',
                        valuePath: 'name',
                        label: 'Role',
                        placeholder: 'Select a role',
                        showIfEmpty: true,
                        className: 'text-purple-800 dark:text-purple-200',
                    },
                ],
            },
            constraints: {
                deletable: "true",
                canAdd: true,
                allowedSourceTypes: ['role'],
            },
            config: {
                dataSchema: {
                    fields: {
                        nodeType: {
                            type: 'string',
                            required: true,
                            default: 'role',
                            label: 'Step Type',
                            ui: {
                                hidden: true,
                            },
                        },
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Approval by Role',
                            label: 'Label',
                            description: 'The label displayed on the role step',
                            validation: {
                                minLength: 3,
                                maxLength: 50,
                            },
                        },
                        selectedRole: {
                            type: 'user',
                            required: true,
                            default: undefined,
                            label: 'Role',
                            description: 'Select the role to assign',
                            ui: {
                                placeholder: 'Select role...',
                            },
                            fetch: {
                                source: 'roles',
                                displayField: 'name',
                                valueField: 'id',
                                storeFields: ['id', 'name', 'description'],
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
                        default: 'Approval by Role',
                        label: 'Label',
                        description: 'The label displayed on the role step',
                    },
                    selectedRole: {
                        type: 'user',
                        required: true,
                        default: undefined,
                        label: 'Selected Role',
                        description: 'The role selected for assignment',
                        fetch: {
                            source: 'roles',
                            displayField: 'name',
                            valueField: 'id',
                            storeFields: ['id', 'name', 'description'],
                        },
                    },
                },
            },
            defaultData: {
                nodeType: 'role',
                label: 'Approval by Role',
                selectedRole: undefined,
            },
        },
        // Auto Approval Node - Automatic approval
        autoApproval: {
            type: 'autoApproval',
            display: {
                ignoreInCatalogue: true,
                label: 'Auto Approval',
                description: 'Automatic approval step',
            },
            metadata: {

                "agent": {
                    "agent_id": "start",
                    "input": {
                        "trigger_event": "proposal.submitted",
                    }
                }

            },
            constraints: {
                deletable: "true",
                canAdd: true,
                blockedSourceTypes: ['group'],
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
            defaultData: {
                nodeType: 'autoApproval',
                label: 'Auto Approval',
                amount: 0,
            },
        },

        // Email Notification Node
        emailNotification: {
            type: 'emailNotification',
            display: {
                ignoreInCatalogue: true,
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
            constraints: {
                blockedSourceTypes: ['group'],
            },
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
                ignoreInCatalogue: true,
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
            constraints: {
                blockedSourceTypes: ['group'],
            },
            defaultData: {
                nodeType: 'conditional',
                label: 'Conditional',
                field: '',
                operator: 'equals',
                value: '',
                description: '',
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
                    },
                },
            },
            constraints: {
                deletable: "if-disconnected",
                canAdd: true,
                canDuplicate: false,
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
            defaultData: {
                nodeType: 'webhookTrigger',
                label: 'Webhook Trigger',
            },
        },
    },
}

export const CAPEX_DRAFT_WORKFLOW_DATA: { nodes: Node[], edges: Edge[] } = {
    "nodes": [
        {
            "id": "start-1",
            "type": "start",
            "position": {
                "x": 401.9303784984806,
                "y": 100
            },
            "data": {
                "nodeType": "start",
                "label": "On Proposal Submit",
                "metadata": {
                    "agent_id": "start",
                    "input": {
                        "trigger_event": "proposal.submitted"
                    }
                }
            },
            "draggable": false,
            "deletable": false,
            "measured": {
                "width": 300,
                "height": 100
            },
            "connectable": false,
            "selectable": true,
            "focusable": false
        },
        {
            "id": "group-1761064942181-kbp9b",
            "type": "group",
            "position": {
                "x": 301.93037849848065,
                "y": 300
            },
            "data": {
                "label": "Approval",
                "metadata": {
                    "agent_id": "group"
                }
            },
            "style": {
                "width": 500,
                "height": 764
            },
            "draggable": false,
            "selectable": false,
            "deletable": false,
            "focusable": false,
            "measured": {
                "width": 500,
                "height": 764
            },
            "connectable": false
        },
        {
            "id": "role-1761163890664-4t9mp",
            "type": "role",
            "position": {
                "x": 100,
                "y": 164
            },
            "data": {
                "nodeType": "role",
                "label": "Approval by Role",
                "metadata": {
                    "agent": {
                        "agent_id": "approval"
                    }
                }
            },
            "parentId": "group-1761064942181-kbp9b",
            "draggable": false,
            "connectable": false,
            "selectable": true,
            "deletable": true,
            "focusable": false,
            "measured": {
                "width": 300,
                "height": 100
            },
            "selected": false
        },
        {
            "id": "role-1761241697808-rgf2h",
            "type": "role",
            "position": {
                "x": 100,
                "y": 364
            },
            "data": {
                "nodeType": "role",
                "label": "Approval by Role",
                "metadata": {
                    "agent": {
                        "agent_id": "approval"
                    }
                }
            },
            "style": {
                "width": 300,
                "height": 100
            },
            "draggable": false,
            "connectable": false,
            "selectable": true,
            "deletable": true,
            "focusable": false,
            "parentId": "group-1761064942181-kbp9b",
            "measured": {
                "width": 300,
                "height": 100
            },
            "selected": true
        },
        {
            "id": "role-1761241699120-hvacd",
            "type": "role",
            "position": {
                "x": 100,
                "y": 564
            },
            "data": {
                "nodeType": "role",
                "label": "Approval by Role",
                "metadata": {
                    "agent": {
                        "agent_id": "approval"
                    }
                }
            },
            "style": {
                "width": 300,
                "height": 100
            },
            "draggable": false,
            "connectable": false,
            "selectable": true,
            "deletable": true,
            "focusable": false,
            "parentId": "group-1761064942181-kbp9b",
            "measured": {
                "width": 300,
                "height": 100
            }
        }
    ],
    "edges": [
        {
            "id": "e-start-1-start-source-group-1761064942181-kbp9b",
            "source": "start-1",
            "sourceHandle": "start-source",
            "target": "group-1761064942181-kbp9b",
            "targetHandle": "group-target",
            "type": "buttonEdge",
            "data": {}
        },
        {
            "id": "e-role-1761163890664-4t9mp-role-source-role-1761241697808-rgf2h",
            "source": "role-1761163890664-4t9mp",
            "sourceHandle": "role-source",
            "target": "role-1761241697808-rgf2h",
            "targetHandle": "role-target",
            "type": "buttonEdge"
        },
        {
            "id": "e-role-1761241697808-rgf2h-role-source-role-1761241699120-hvacd",
            "source": "role-1761241697808-rgf2h",
            "sourceHandle": "role-source",
            "target": "role-1761241699120-hvacd",
            "targetHandle": "role-target",
            "type": "buttonEdge"
        }
    ]
}
