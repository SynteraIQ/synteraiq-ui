'use client';
import { useCallback, useState } from 'react';
import {
    ReactFlow,
    ReactFlowProvider,
    MiniMap,
    Controls,
    Background,
    useNodesState,
    useEdgesState,
    addEdge,
    useReactFlow,
    type Node,
    type Connection,
} from '@xyflow/react';
import { ApprovalNode } from '@/src/features/workflow-builder/nodes/approvals/ApprovalNode';
import { SequentialGroupNode } from '@/src/features/workflow-builder/nodes/groups/SequentialGroupNode';
import { ParallelGroupNode } from '@/src/features/workflow-builder/nodes/groups/ParallelGroupNode';
import { StartNode } from '@/src/features/workflow-builder/nodes/start/StartNode';
import { EndNode } from '@/src/features/workflow-builder/nodes/end/EndNode';
import { AutoApprovalNode } from '@/src/features/workflow-builder/nodes/auto-approval/AutoApprovalNode';
import { EmailNotificationNode } from '@/src/features/workflow-builder/nodes/notification/EmailNotificationNode';
import { OutputDialog } from '@/src/features/workflow-builder/ui/OutputDialog/OutputDialog';
import { NodeCatalog } from '@/src/features/workflow-builder/ui/NodeCatalog/NodeCatalog';
import { NodeTypeDefinition } from '@/src/features/workflow-builder/ui/NodeCatalog/node-catalog.types';
import { useConnectionValidation } from '@/src/features/workflow-builder/hooks/use-connection-validation';
import { Button } from '@synteraiq/design-system';
import { FileJson, UserCheck } from 'lucide-react';

import '@xyflow/react/dist/style.css';

// Define custom node types outside component to prevent re-renders
const nodeTypes = {
    approval: ApprovalNode,
    sequential: SequentialGroupNode,
    parallel: ParallelGroupNode,
    start: StartNode,
    end: EndNode,
    autoApproval: AutoApprovalNode,
    emailNotification: EmailNotificationNode,
};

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
        "measured": {
            "width": 201,
            "height": 84
        },
        "selected": false,
        "dragging": false
    },
    {
        "id": "auto-approval-1",
        "type": "autoApproval",
        "position": {
            "x": 376,
            "y": 187
        },
        "data": {
            "label": "Auto Approval Check",
            "amount": 50000
        },
        "measured": {
            "width": 256,
            "height": 150
        },
        "selected": false,
        "dragging": false
    },
    {
        "id": "email-auto-1",
        "type": "emailNotification",
        "position": {
            "x": -25.67522666522831,
            "y": 770.5946509141905
        },
        "data": {
            "label": "Auto Approval Notification",
            "recipient": "submitter@company.com",
            "message": "Your proposal has been automatically approved"
        },
        "measured": {
            "width": 400,
            "height": 150
        },
        "selected": false,
        "dragging": false
    },
    {
        "id": "sequential-1",
        "type": "sequential",
        "position": {
            "x": 892.4728078113843,
            "y": 398.9902695820093
        },
        "data": {
            "label": "Sequential Approval Process"
        },
        "style": {
            "width": 400,
            "height": 300
        },
        "measured": {
            "width": 467,
            "height": 646
        },
        "selected": false,
        "dragging": false,
        "width": 467,
        "height": 646,
        "resizing": false
    },
    {
        "id": "end-1",
        "type": "end",
        "position": {
            "x": 414.100310824659,
            "y": 1701.4147551588378
        },
        "data": {
            "label": "End"
        },
        "measured": {
            "width": 200,
            "height": 84
        },
        "selected": false,
        "dragging": false
    },
    {
        "id": "parallel-1",
        "type": "parallel",
        "position": {
            "x": 583.1818271120953,
            "y": 1166.2086191950136
        },
        "data": {
            "label": "Parallel Approvals Example"
        },
        "style": {
            "width": 400,
            "height": 200
        },
        "measured": {
            "width": 1083,
            "height": 393
        },
        "selected": true,
        "dragging": false,
        "width": 1083,
        "height": 393,
        "resizing": false
    },
    {
        "id": "approval-1760101644591",
        "type": "approval",
        "position": {
            "x": 121.66043573229706,
            "y": 77.19418397814525
        },
        "data": {
            "label": "New Approval"
        },
        "measured": {
            "width": 250,
            "height": 86
        },
        "selected": false,
        "dragging": false,
        "parentId": "sequential-1",
        "extent": "parent"
    },
    {
        "id": "approval-1760101645360",
        "type": "approval",
        "position": {
            "x": 121.06803296070177,
            "y": 204.37473668907558
        },
        "data": {
            "label": "New Approval"
        },
        "measured": {
            "width": 250,
            "height": 86
        },
        "selected": false,
        "dragging": false,
        "parentId": "sequential-1",
        "extent": "parent"
    }
];

const initialEdges = [
    {
        "id": "e-start-auto",
        "source": "start-1",
        "target": "auto-approval-1"
    },
    {
        "id": "e-auto-email1",
        "source": "auto-approval-1",
        "target": "email-auto-1",
        "label": "yes",
        "labelStyle": {
            "fill": "#10b981",
            "fontWeight": 600
        },
        "labelBgStyle": {
            "fill": "#ecfdf5"
        }
    },
    {
        "id": "e-email1-end1",
        "source": "email-auto-1",
        "target": "end-1"
    },
    {
        "id": "e-auto-sequential",
        "source": "auto-approval-1",
        "target": "sequential-1",
        "label": "no",
        "labelStyle": {
            "fill": "#ef4444",
            "fontWeight": 600
        },
        "labelBgStyle": {
            "fill": "#fef2f2"
        }
    },
    {
        "id": "e-sequential-parallel",
        "source": "sequential-1",
        "target": "parallel-1"
    },
    {
        "id": "e-parallel-end",
        "source": "parallel-1",
        "target": "end-1"
    },
    {
        "id": "e-approval1-2",
        "source": "approval-1",
        "target": "approval-2"
    },
    {
        "source": "approval-1760101644591",
        "target": "approval-1760101645360",
        "id": "xy-edge__approval-1760101644591-approval-1760101645360"
    },
    {
        "source": "approval-1760101645360",
        "target": "approval-1760101776553",
        "id": "xy-edge__approval-1760101645360-approval-1760101776553"
    }
];

// Define available node types for the catalog
const availableNodeTypes: NodeTypeDefinition[] = [
    {
        type: 'approval',
        label: 'Approval Node',
        description: 'Add an approval step with user selection',
        icon: UserCheck,
        defaultData: {
            label: 'New Approval',
        },
    },
];

function Flow() {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const [outputDialogOpen, setOutputDialogOpen] = useState(false);
    const { getIntersectingNodes, getViewport } = useReactFlow();
    const { isValidConnection } = useConnectionValidation();

    const onConnect = useCallback((params: Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

    /**
     * Handle node selection from catalog
     * Adds a new node at the center of the current viewport
     */
    const handleNodeSelect = useCallback(
        (nodeType: NodeTypeDefinition) => {
            // Get viewport info to calculate center position
            const viewport = getViewport();
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            // Calculate center position in flow coordinates
            const centerX = (viewportWidth / 2 - viewport.x) / viewport.zoom;
            const centerY = (viewportHeight / 2 - viewport.y) / viewport.zoom;

            // Generate unique ID for the new node
            const newId = `${nodeType.type}-${Date.now()}`;

            // Create new node
            const newNode: Node = {
                id: newId,
                type: nodeType.type,
                position: { x: centerX - 125, y: centerY - 50 }, // Offset to center the node
                data: nodeType.defaultData,
            };

            // Add node to the flow
            setNodes((nds) => [...nds, newNode]);
        },
        [getViewport, setNodes]
    );

    /**
     * Handle node drag stop to manage parent-child relationships
     * When a node is dragged over a group, set the parentId
     */
    const onNodeDragStop = useCallback(
        (_event: React.MouseEvent, node: Node) => {
            // Only handle approval nodes without a parent
            if (node.type !== 'approval' || node.parentId) return;

            // Get all intersecting nodes (nodes that overlap with the dragged node)
            const intersections = getIntersectingNodes(node);

            // Find if we're intersecting with a group node (sequential or parallel)
            const groupNode = intersections.find(
                (n) => n.type === 'sequential' || n.type === 'parallel'
            );

            // If we found a group node, add node as child
            if (groupNode) {
                setNodes((nds) =>
                    nds.map((n) => {
                        if (n.id === node.id) {
                            // Calculate position relative to new parent
                            const relativeX = (node.position?.x || 0) - (groupNode.position?.x || 0);
                            const relativeY = (node.position?.y || 0) - (groupNode.position?.y || 0);

                            return {
                                ...n,
                                position: { x: relativeX, y: relativeY },
                                parentId: groupNode.id,
                                extent: 'parent',
                                style: undefined,
                            };
                        }
                        return n;
                    })
                );
            }
        },
        [getIntersectingNodes, setNodes]
    );

    return (
        <>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onNodeDragStop={onNodeDragStop}
                isValidConnection={isValidConnection}
                nodeTypes={nodeTypes}
            >
                <MiniMap />
                <Controls />
                <Background />
            </ReactFlow>

            {/* Node Catalog */}
            <NodeCatalog
                nodeTypes={availableNodeTypes}
                onNodeSelect={handleNodeSelect}
            />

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