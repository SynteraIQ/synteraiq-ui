'use client';
import { useConnectionValidation } from '@/src/features/workflow-builder/hooks/use-connection-validation';
import { AutoApprovalNode } from '@/src/features/workflow-builder/nodes/auto-approval/AutoApprovalNode';
import { EndNode } from '@/src/features/workflow-builder/nodes/end/EndNode';
import { ParallelGroupNode } from '@/src/features/workflow-builder/nodes/groups/ParallelGroupNode';
import { SequentialGroupNode } from '@/src/features/workflow-builder/nodes/groups/SequentialGroupNode';
import { EmailNotificationNode } from '@/src/features/workflow-builder/nodes/notification/EmailNotificationNode';
import { ConditionalNode } from '@/src/features/workflow-builder/nodes/conditional/ConditionalNode';
import { StartNode } from '@/src/features/workflow-builder/nodes/start/StartNode';
import { TestNode } from '@/src/features/workflow-builder/nodes/test/TestNode';
import { DynamicNode } from '@/src/features/workflow-builder/nodes/dynamic/DynamicNode';
import { CustomButtonEdge } from '@/src/features/workflow-builder/edges/CustomButtonEdge';
import { OutputDialog } from '@/src/features/workflow-builder/ui/OutputDialog/OutputDialog';
import { Button } from '@synteraiq/design-system';
import {
    Background,
    Controls,
    MiniMap,
    ReactFlow,
    ReactFlowProvider,
    useEdgesState,
    useNodesState,
    useReactFlow,
    type Node
} from '@xyflow/react';
import { FileJson, UserCheck } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';

import '@xyflow/react/dist/style.css';
import { WorkflowSchema } from '@/src/features/workflow-builder/model/workflow-schema.types';
import { useWorkflowSchemaStore } from '@/src/features/workflow-builder/model/use-workflow-schema-store';
import { applySchemaConstraints } from '@/src/features/workflow-builder/model/schema-parser';


function Flow() {


    // Define custom node types outside component to prevent re-renders
    const nodeTypes = {
        approval: DynamicNode,
        sequential: SequentialGroupNode,
        parallel: ParallelGroupNode,
        start: StartNode,
        end: EndNode,
        autoApproval: AutoApprovalNode,
        emailNotification: EmailNotificationNode,
        conditional: ConditionalNode,
        test: TestNode,
        esign: DynamicNode,
        parentExample: DynamicNode
    };

    // Define custom edge types
    const edgeTypes = {
        buttonEdge: CustomButtonEdge,
    };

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
                width: 800,
                height: 300,
            },
        },
        nodeSchemas: {
            // Start Node - Entry point that can only connect to group nodes
            start: {
                type: 'start',
                display: {
                    label: 'Start Node',
                    description: 'Workflow entry point triggered on proposal submit',
                    ignoreInCatalogue: true,
                },
                constraints: {
                    canAdd: true,
                    canGroup: false,
                    canHaveChildren: false,
                },
                handles: [
                    {
                        id: 'start-source',
                        type: 'source',
                        position: 'bottom',
                        connection: {
                            // allowedNodeTypes: ['parallel', 'sequential'],
                            blockedNodeTypes: ['sequential', 'parallel'],

                            maxConnections: 1,
                            minConnections: 1,
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: false,
                            canReconnect: true,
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
                            description: 'The label displayed on the start node',
                        },
                    },
                }
            },

            // Parallel Group Node - Can connect to other group nodes
            parallel: {

                type: 'parallel',
                display: {
                    label: 'Parallel Layout',
                    description: 'Agents that are executed in parallel',
                    // ignoreInCatalogue: true, // deactivating for now because It's not ready yet for POC

                },
                constraints: {
                    canHaveChildren: true,
                    childrenType: ['approval'],
                },
                handles: [
                    {
                        id: 'parallel-target',
                        type: 'target',
                        position: 'top',
                        connection: {
                            // allowedNodeTypes: ['start', 'parallel', 'sequential'],

                        },
                    },
                    {
                        id: 'parallel-source',
                        type: 'source',
                        position: 'bottom',
                        connection: {
                            // allowedNodeTypes: ['parallel', 'sequential'],
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: true,
                            canReconnect: true,
                        },
                    },
                ]

            },

            // Sequential Group Node - Can connect to other group nodes
            sequential: {
                type: 'sequential',
                display: {
                    label: 'Sequential Layout',
                    description: 'Agents that are executed sequentially',
                    // ignoreInCatalogue: true, // deactivating for now because It's not ready yet for POC

                },
                constraints: {

                    canHaveChildren: true,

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
                        isDraggingOut: {
                            type: 'boolean',
                            required: false,
                            default: false,
                            label: 'Is Dragging Out',
                            description: 'Internal flag for drag-out warning overlay',
                        },
                    },
                },
                defaultData: {
                    label: 'Sequential Group',
                    isDraggingOut: false,
                },
            },

            // End Node - Exit point
            end: {
                type: 'end',
                display: {
                    label: 'End Node',
                    description: 'Workflow end point',
                    ignoreInCatalogue: true,
                },
                constraints: {
                    canAdd: true,
                    canHaveChildren: false,
                    draggable: true,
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
                    border: 'border-2 border-blue-500/50',
                    borderRadius: 'rounded-lg',
                    shadow: 'shadow-sm',
                    hover: 'hover:shadow-md hover:border-blue-500',
                },
                header: {
                    icon: 'UserCheck',
                    iconBackground: 'bg-blue-500',
                    iconColor: 'text-white',
                    textColor: 'text-blue-900 dark:text-blue-100',
                    showDeleteButton: true,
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
                                label: 'Node Type',
                                ui: {
                                    hidden: true,
                                },
                            },
                            label: {
                                type: 'string',
                                required: true,
                                default: 'Approval',
                                label: 'Label',
                                description: 'The label displayed on the approval node',
                                validation: {
                                    minLength: 3,
                                    maxLength: 50,
                                },
                            },
                            selectedUser: {
                                type: 'approvers',
                                required: true,
                                default: undefined,
                                label: 'Approver',
                                description: 'Select the user who will approve',
                                ui: {
                                    placeholder: 'Select approver...',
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
                            description: 'The label displayed on the approval node',
                        },
                        selectedUser: {
                            type: 'user',
                            required: true,
                            default: undefined,
                            label: 'Selected User',
                            description: 'The user selected for approval',
                            schema: {
                                fields: {
                                    id: {
                                        type: 'string',
                                        required: true,
                                        default: '',
                                        label: 'ID',
                                        description: 'The ID of the selected user',
                                    },
                                    email: {
                                        type: 'string',
                                        required: true,
                                        default: '',
                                        label: 'Email',
                                        description: 'The email of the selected user',
                                    },
                                    full_name: {
                                        type: 'string',
                                        required: true,
                                        default: '',
                                        label: 'Full Name',
                                        description: 'The full name of the selected user',
                                    },
                                },
                            },
                        },
                    },
                },
                constraints: {
                    canHaveChildren: false,
                    deletable: true,
                },
                handles: [
                    {
                        id: 'approval-target',
                        type: 'target',
                        position: 'top',
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: false,
                            canReconnect: true,
                        },
                    },
                    {
                        id: 'approval-source',
                        type: 'source',
                        position: 'bottom',
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: true,
                            canReconnect: true,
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
                constraints: {
                    canHaveChildren: false,
                },
                dataSchema: {
                    fields: {
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Auto Approval',
                            label: 'Label',
                            description: 'The label displayed on the auto approval node',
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
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: false,
                            canReconnect: true,
                        },
                    },
                    {
                        id: 'autoApproval-source',
                        type: 'source',
                        position: 'bottom',
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: true,
                            canReconnect: true,
                        },
                    },
                ],
            },

            // Email Notification Node
            emailNotification: {
                type: 'emailNotification',
                display: {
                    label: 'Email Notification',
                    description: 'Send email notification',
                },
                constraints: {
                    canHaveChildren: false,
                },
                dataSchema: {
                    fields: {
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Email Notification',
                            label: 'Label',
                            description: 'The label displayed on the email notification node',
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
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: false,
                            canReconnect: true,
                        },
                    },
                    {
                        id: 'emailNotification-source',
                        type: 'source',
                        position: 'bottom',
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: true,
                            canReconnect: true,
                        },
                    },
                ],
            },

            // Conditional Node - Dynamic branching logic
            conditional: {
                type: 'conditional',
                display: {
                    label: 'Conditional',
                    description: 'Conditional branching logic',
                },
                constraints: {
                    canHaveChildren: false,
                },
                dataSchema: {
                    fields: {
                        label: {
                            type: 'string',
                            required: true,
                            default: 'Conditional',
                            label: 'Label',
                            description: 'The label displayed on the conditional node',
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
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: false,
                            canReconnect: true,
                        },
                    },
                    {
                        id: 'conditional-source',
                        type: 'source',
                        position: 'bottom',
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: true,
                            canReconnect: true,
                        },
                    },
                ],
            },

            // Test Node - Demonstrates dynamic form configuration
            test: {
                type: 'test',
                display: {
                    label: 'Test Node',
                    description: 'Demonstrates dynamic form configuration',
                },
                config: {
                    dataSchema: {
                        fields: {
                            label: {
                                type: 'string',
                                required: true,
                                default: 'Test Node',
                                label: 'Label',
                                description: 'The node label',
                                validation: {
                                    minLength: 3,
                                    maxLength: 50,
                                },
                            },
                            description: {
                                type: 'string',
                                required: false,
                                default: '',
                                label: 'Description',
                                description: 'Optional description',
                                validation: {
                                    maxLength: 200,
                                },
                            },
                            priority: {
                                type: 'number',
                                required: true,
                                default: 1,
                                label: 'Priority',
                                description: 'Priority level (1-10)',
                                validation: {
                                    min: 1,
                                    max: 10,
                                },
                            },
                            isActive: {
                                type: 'boolean',
                                required: true,
                                default: true,
                                label: 'Active',
                                description: 'Is this node active?',
                            },
                            email: {
                                type: 'email',
                                required: true,
                                default: '',
                                label: 'Email',
                                description: 'Contact email',
                            },
                        },
                    },
                },
                constraints: {
                    canHaveChildren: false,
                },
                handles: [
                    {
                        id: 'test-target',
                        type: 'target',
                        position: 'top',
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: false,
                            canReconnect: true,
                        },
                    },
                    {
                        id: 'test-source',
                        type: 'source',
                        position: 'bottom',
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: true,
                            canReconnect: true,
                        },
                    },
                ],
                defaultData: {
                    label: 'Test Node',
                    description: '',
                    priority: 5,
                    isActive: true,
                    email: '',
                },
            },

            // E-Sign Node - Demonstrates DynamicNode with full schema configuration
            esign: {
                type: 'esign',
                display: {
                    label: 'E-Sign Document',
                    description: 'Digital signature node',
                },
                style: {
                    background: 'bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30',
                    border: 'border-2 border-purple-500/50',
                    borderRadius: 'rounded-lg',
                    shadow: 'shadow-sm',
                    hover: 'hover:shadow-md hover:border-purple-500',
                },
                header: {
                    icon: 'FileSignature',
                    iconBackground: 'bg-purple-500',
                    iconColor: 'text-white',
                    textColor: 'text-purple-900 dark:text-purple-100',
                    showDeleteButton: true,
                },
                content: {
                    type: 'dynamic',
                    fields: [
                        {
                            type: 'paragraph',
                            sourceField: 'description',
                            placeholder: 'No description provided',
                            showIfEmpty: true,
                            className: 'italic text-purple-600 dark:text-purple-400',
                        },
                        {
                            type: 'keyValue',
                            sourceField: 'assignedTo',
                            label: 'Assigned to',
                            placeholder: 'Not assigned',
                            showIfEmpty: false,
                            className: 'text-purple-800 dark:text-purple-200',
                        },
                        {
                            type: 'keyValue',
                            sourceField: 'role',
                            label: 'Role',
                            placeholder: 'No role specified',
                            showIfEmpty: true,
                            className: 'text-purple-700 dark:text-purple-300',
                        },
                    ],
                },
                config: {
                    dataSchema: {
                        fields: {
                            nodeType: {
                                type: 'string',
                                required: true,
                                default: 'esign',
                                label: 'Node Type',
                                ui: {
                                    hidden: true,
                                },
                            },
                            label: {
                                type: 'string',
                                required: true,
                                default: 'E-Sign',
                                label: 'Label',
                                description: 'The label displayed on the node',
                                validation: {
                                    minLength: 3,
                                    maxLength: 50,
                                },
                            },
                            description: {
                                type: 'string',
                                required: false,
                                default: '',
                                label: 'Description',
                                description: 'Optional description of the signature requirement',
                                ui: {
                                    widget: 'textarea',
                                    placeholder: 'e.g., Sign Purchase Order Agreement',
                                },
                            },
                            assignedTo: {
                                type: 'string',
                                required: true,
                                default: '',
                                label: 'Assigned To',
                                description: 'Who needs to sign',
                                ui: {
                                    placeholder: 'e.g., Buyer, Vendor, CFO',
                                },
                            },
                            role: {
                                type: 'string',
                                required: true,
                                default: '',
                                label: 'Role',
                                description: 'The role of the signer',
                                ui: {
                                    placeholder: 'e.g., Approver, Reviewer',
                                },
                            },
                        },
                    },
                },
                constraints: {
                    deletable: true,
                    resizable: false,
                    draggable: true,
                    canHaveChildren: false,
                },
                handles: [
                    {
                        id: 'esign-target',
                        type: 'target',
                        position: 'top',
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: false,
                            canReconnect: true,
                        },
                    },
                    {
                        id: 'esign-source',
                        type: 'source',
                        position: 'bottom',
                        connection: {
                            canConnectOutsideParent: false,
                            canConnectToSelf: false,
                            canConnectToAlreadyConnected: true,
                            canReconnect: true,
                        },
                    },
                ],
                defaultData: {
                    nodeType: 'esign',
                    label: 'Sign Purchase Order Agreement',
                    description: '',
                    assignedTo: 'Buyer',
                    role: '',
                },
            },

        },

    }

    const initialNodes: Node[] = [
        {
            "id": "start-1",
            "type": "start",
            "position": {
                "x": 401.9303784984806,
                "y": 29.404385417361667
            },
            "data": {
                "label": "On Proposal Submit"
            },

        },
        {
            "id": "test-1",
            "type": "test",
            "position": {
                "x": 100,
                "y": 300
            },
            "data": {
                "label": "Test Node",
                "description": "Demo node with dynamic form",
                "priority": 5,
                "isActive": true,
                "email": "test@example.com"
            },

        },
        {
            "id": "esign-1",
            "type": "esign",
            "position": {
                "x": 700,
                "y": 300
            },
            "data": {
                "nodeType": "esign",
                "label": "Sign Purchase Order Agreement",
                "description": "Buyer signature required for approval",
                "assignedTo": "Buyer",
                "role": "Approver"
            },

        },
        {
            "id": "end-1",
            "type": "end",
            "position": {
                "x": 401.9303784984806,
                "y": 200.404385417361667
            },
            "data": {
                "label": "End"
            },

        }
    ];

    const initialEdges = [
        {
            "id": "e-start-end",
            "source": "start-1",
            "sourceHandle": "start-source",
            "target": "end-1",
            "type": "buttonEdge"
        },

    ];



    // Apply schema constraints to initial nodes
    const parsedInitialNodes = useMemo(() => applySchemaConstraints(initialNodes, workflowSchemaConfig), [workflowSchemaConfig]);

    const [nodes, setNodes, onNodesChange] = useNodesState(parsedInitialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const [outputDialogOpen, setOutputDialogOpen] = useState(false);
    const { getIntersectingNodes, getViewport } = useReactFlow();
    const { isValidConnection } = useConnectionValidation();
    const setSchema = useWorkflowSchemaStore(state => state.setSchema);

    useEffect(() => {
        setSchema(workflowSchemaConfig);
    }, [workflowSchemaConfig]);


    return (
        <>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}

                isValidConnection={isValidConnection}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                nodesDraggable={false}
                nodesFocusable={false}
                nodesConnectable={false}
                edgesReconnectable={false}
                edgesFocusable={false}
                defaultEdgeOptions={{
                    selectable: false,
                    focusable: false,
                }}
            >
                <MiniMap />
                <Controls />
                <Background />
            </ReactFlow>



            {/* Export Button */}
            <div className="fixed top-20 right-4 z-50">
                <Button
                    onClick={() => setOutputDialogOpen(true)}
                    size="sm"
                    className="gap-2 shadow-lg"
                >
                    <FileJson className="h-4 w-4" />
                    View JSON
                </Button>
            </div>

            {/* Output Dialog */}
            <OutputDialog
                open={outputDialogOpen}
                onOpenChange={setOutputDialogOpen}
                nodes={nodes}
                edges={edges}
            />
        </>
    );
}

// Wrap Flow with ReactFlowProvider to enable useReactFlow hook
export default function FlowWithProvider() {
    return (
        <ReactFlowProvider>
            <Flow />
        </ReactFlowProvider>
    );
}