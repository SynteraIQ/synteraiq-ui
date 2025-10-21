'use client';
import { useConnectionValidation } from '@/src/features/workflow-builder/hooks/use-connection-validation';
import { DynamicGroupNode } from '@/src/features/workflow-builder/nodes/groups/DynamicGroupNode';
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
    type Node,
    type Edge
} from '@xyflow/react';
import { FileJson } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';

import '@xyflow/react/dist/style.css';
import { WorkflowSchema } from '@/src/features/workflow-builder/model/workflow-schema.types';
import { useWorkflowSchemaStore } from '@/src/features/workflow-builder/model/use-workflow-schema-store';
import { applySchemaConstraints } from '@/src/features/workflow-builder/model/schema-parser';

interface WorkflowBuilderProps {
    workflowSchemaConfig: WorkflowSchema;
    initialNodes: Node[];
    initialEdges: Edge[];
}

function Flow({ workflowSchemaConfig, initialNodes, initialEdges }: WorkflowBuilderProps) {
    // Define custom node types outside component to prevent re-renders
    const nodeTypes = {
        approval: DynamicNode,
        sequential: DynamicGroupNode,
        parallel: DynamicGroupNode,
        start: DynamicNode,
        end: DynamicNode,
        autoApproval: DynamicNode,
        emailNotification: DynamicNode,
        conditional: DynamicNode,
        resizableExample: DynamicNode,
        parentExample: DynamicNode
    };

    // Define custom edge types
    const edgeTypes = {
        buttonEdge: CustomButtonEdge,
    };

    // Apply schema constraints to initial nodes
    const parsedInitialNodes = useMemo(() => applySchemaConstraints(initialNodes, workflowSchemaConfig), [initialNodes, workflowSchemaConfig]);

    const [nodes, _setNodes, onNodesChange] = useNodesState(parsedInitialNodes);
    const [edges, _setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const [outputDialogOpen, setOutputDialogOpen] = useState(false);
    const { isValidConnection } = useConnectionValidation();
    const setSchema = useWorkflowSchemaStore(state => state.setSchema);

    useEffect(() => {
        setSchema(workflowSchemaConfig);
    }, [workflowSchemaConfig, setSchema]);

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
export function WorkflowBuilder(props: WorkflowBuilderProps) {
    return (
        <ReactFlowProvider>
            <Flow {...props} />
        </ReactFlowProvider>
    );
}

