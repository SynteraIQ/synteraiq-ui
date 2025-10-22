'use client';
import { WorkflowBuilder } from '@/src/features/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { WorkflowSchema } from '@/src/features/workflow-builder/model/workflow-schema.types';
import type { Node, Edge } from '@xyflow/react';

export default function WorkflowPage() {
    const workflowSchemaConfig: WorkflowSchema = {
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
    }

    // const initialNodes: Node[] = [
    //     {
    //         "id": "start-1",
    //         "type": "start",
    //         "position": {
    //             "x": 401.9303784984806,
    //             "y": 100
    //         },
    //         "data": {
    //             "nodeType": "start",
    //             "label": "On Proposal Submit"
    //         },

    //     },
    //     {
    //         "id": "end-1",
    //         "type": "end",
    //         "position": {
    //             "x": 401.9303784984806,
    //             "y": 300
    //         },
    //         "data": {
    //             "nodeType": "end",
    //             "label": "End"
    //         },

    //     }
    // ];

    // const initialEdges: Edge[] = [
    //     {
    //         "id": "e-start-end",
    //         "source": "start-1",
    //         "sourceHandle": "start-source",
    //         "target": "end-1",
    //         "type": "buttonEdge"
    //     },

    // ];

    const initialNodes: Node[] = [
        {
            "id": "start-1",
            "type": "start",
            "position": {
                "x": 401.9303784984806,
                "y": 100
            },
            "data": {
                "nodeType": "start",
                "label": "On Proposal Submit"
            },
            "draggable": false,
            "deletable": false,
            "measured": {
                "width": 300,
                "height": 100
            }
        },
        {
            "id": "end-1",
            "type": "end",
            "position": {
                "x": 401.93037849848065,
                "y": 1528
            },
            "data": {
                "nodeType": "end",
                "label": "End"
            },
            "draggable": true,
            "deletable": false,
            "measured": {
                "width": 300,
                "height": 100
            }
        },
        {
            "id": "sequential-1761064942181-kbp9b",
            "type": "sequential",
            "position": {
                "x": 301.93037849848065,
                "y": 300
            },
            "data": {
                "label": "Approval",

            },
            "style": {
                "width": 500,
                "height": 564
            },
            "draggable": false,
            "selectable": false,
            "deletable": true,
            "focusable": false,
            "measured": {
                "width": 500,
                "height": 564
            }
        },
        {
            "id": "autoApproval-1761064951761-ndu0p",
            "type": "autoApproval",
            "position": {
                "x": 100,
                "y": 164
            },
            "data": {
                "nodeType": "autoApproval",
                "label": "Auto Approval",
                "amount": 5000
            },
            "parentId": "sequential-1761064942181-kbp9b",
            "draggable": false,
            "deletable": true,
            "measured": {
                "width": 300,
                "height": 100
            },
            "selected": false
        },
        {
            "id": "approval-1761064953636-098r5",
            "type": "approval",
            "position": {
                "x": 100,
                "y": 364
            },
            "data": {
                "nodeType": "approval",
                "label": "CFO Approval",

            },
            "style": {
                "width": 300,
                "height": 100
            },
            "draggable": false,
            "deletable": true,
            "parentId": "sequential-1761064942181-kbp9b",
            "measured": {
                "width": 300,
                "height": 100
            },
            "selected": false
        },
        {
            "id": "sequential-1761064984379-riuth",
            "type": "sequential",
            "position": {
                "x": 301.93037849848065,
                "y": 964
            },
            "data": {
                "label": "Notification",

            },
            "style": {
                "width": 500,
                "height": 364
            },
            "draggable": false,
            "selectable": false,
            "deletable": true,
            "focusable": false,
            "measured": {
                "width": 500,
                "height": 364
            }
        },
        {
            "id": "emailNotification-1761065004970-y5qoo",
            "type": "emailNotification",
            "position": {
                "x": 100,
                "y": 164
            },
            "data": {
                "nodeType": "emailNotification",
                "label": "Email Notification",
                "message": "Proposal Approved"
            },
            "parentId": "sequential-1761064984379-riuth",
            "draggable": false,
            "deletable": true,
            "measured": {
                "width": 300,
                "height": 100
            },
            "selected": true
        }
    ]

    const initialEdges: Edge[] = [
        {
            "id": "e-start-1-start-source-sequential-1761064942181-kbp9b",
            "source": "start-1",
            "sourceHandle": "start-source",
            "target": "sequential-1761064942181-kbp9b",
            "targetHandle": "sequential-target",
            "type": "buttonEdge"
        },
        {
            "id": "e-autoApproval-1761064951761-ndu0p-autoApproval-source-approval-1761064953636-098r5",
            "source": "autoApproval-1761064951761-ndu0p",
            "sourceHandle": "autoApproval-source",
            "target": "approval-1761064953636-098r5",
            "targetHandle": "approval-target",
            "type": "buttonEdge"
        },
        {
            "id": "e-sequential-1761064942181-kbp9b-sequential-source-sequential-1761064984379-riuth",
            "source": "sequential-1761064942181-kbp9b",
            "sourceHandle": "sequential-source",
            "target": "sequential-1761064984379-riuth",
            "targetHandle": "sequential-target",
            "type": "buttonEdge"
        },
        {
            "id": "e-sequential-1761064984379-riuth-end-1",
            "source": "sequential-1761064984379-riuth",
            "sourceHandle": "sequential-source",
            "target": "end-1",
            "type": "buttonEdge"
        }
    ]

    return (
        <WorkflowBuilder
            workflowSchemaConfig={workflowSchemaConfig}
            initialNodes={initialNodes}
            initialEdges={initialEdges}
            workflowId='123'
        />
    );
}