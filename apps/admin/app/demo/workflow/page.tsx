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
import { Button } from '@synteraiq/design-system';
import { FileJson } from 'lucide-react';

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
            "x": 403.4460950649911,
            "y": 43.10780987001779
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
            "x": 575,
            "y": 446
        },
        "data": {
            "label": "Sequential Approval Process"
        },
        "style": {
            "width": 400,
            "height": 300
        },
        "measured": {
            "width": 514,
            "height": 368
        },
        "selected": false,
        "dragging": false,
        "width": 514,
        "height": 368,
        "resizing": false
    },
    {
        "id": "approval-1",
        "type": "approval",
        "position": {
            "x": 131.55758320478947,
            "y": 77.70260329000598
        },
        "data": {
            "label": "Manager Approval"
        },
        "parentId": "sequential-1",
        "extent": "parent",
        "measured": {
            "width": 250,
            "height": 86
        },
        "selected": false,
        "dragging": false
    },
    {
        "id": "approval-2",
        "type": "approval",
        "position": {
            "x": 132.70628155978648,
            "y": 198.37917367995271
        },
        "data": {
            "label": "Director Approval"
        },
        "parentId": "sequential-1",
        "extent": "parent",
        "measured": {
            "width": 250,
            "height": 86
        },
        "selected": false,
        "dragging": false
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
            "x": 574,
            "y": 836.5
        },
        "data": {
            "label": "Parallel Approvals Example"
        },
        "style": {
            "width": 400,
            "height": 200
        },
        "measured": {
            "width": 529,
            "height": 430
        },
        "selected": false,
        "dragging": false,
        "width": 529,
        "height": 430,
        "resizing": false
    },
    {
        "id": "approval-3",
        "type": "approval",
        "position": {
            "x": 142.5724387897094,
            "y": 100.20444242489623
        },
        "data": {
            "label": "Legal Approval"
        },
        "parentId": "parallel-1",
        "extent": "parent",
        "measured": {
            "width": 250,
            "height": 86
        },
        "selected": false,
        "dragging": false
    },
    {
        "id": "approval-4",
        "type": "approval",
        "position": {
            "x": 144.86247896014243,
            "y": 200.1411993096383
        },
        "data": {
            "label": "Finance Approval"
        },
        "parentId": "parallel-1",
        "extent": "parent",
        "measured": {
            "width": 250,
            "height": 86
        },
        "selected": false,
        "dragging": false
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
    }
];

function Flow() {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const [outputDialogOpen, setOutputDialogOpen] = useState(false);
    const { getIntersectingNodes } = useReactFlow();

    const onConnect = useCallback((params: Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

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
                nodeTypes={nodeTypes}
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