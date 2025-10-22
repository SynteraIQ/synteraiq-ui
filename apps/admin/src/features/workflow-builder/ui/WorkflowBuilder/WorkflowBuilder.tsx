'use client';
import { useConnectionValidation } from '@/src/features/workflow-builder/hooks/use-connection-validation';
import { useWorkflowExecution } from '@/src/features/workflow-builder/hooks/use-workflow-execution';
import { DynamicGroupNode } from '@/src/features/workflow-builder/nodes/groups/DynamicGroupNode';
import { DynamicNode } from '@/src/features/workflow-builder/nodes/dynamic/DynamicNode';
import { CustomButtonEdge } from '@/src/features/workflow-builder/edges/CustomButtonEdge';
import { ExecutionEdge } from '@/src/features/workflow-builder/edges/ExecutionEdge';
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
import { FileJson, Play, Square } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';

import '@xyflow/react/dist/style.css';
import { WorkflowSchema } from '@/src/features/workflow-builder/model/workflow-schema.types';
import { useWorkflowSchemaContext } from '@/src/features/workflow-builder/providers/use-workflow-schema-context';
import { WorkflowSchemaProvider } from '@/src/features/workflow-builder/providers/workflow-schema-provider';
import { applySchemaConstraints } from '@/src/features/workflow-builder/model/schema-parser';

interface WorkflowBuilderProps {
    workflowSchemaConfig: WorkflowSchema;
    initialNodes: Node[];
    initialEdges: Edge[];
    /** Optional workflow ID for execution visualization */
    workflowId?: string;
    /** Whether to start in execution mode (default: false) */
    defaultExecutionMode?: boolean;
}

function Flow({ workflowSchemaConfig, initialNodes, initialEdges, workflowId, defaultExecutionMode = false }: WorkflowBuilderProps) {
    // Execution mode state
    const [executionMode, setExecutionMode] = useState(defaultExecutionMode);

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

    // Define custom edge types - switch based on execution mode
    const edgeTypes = useMemo(() => ({
        buttonEdge: executionMode ? ExecutionEdge : CustomButtonEdge,
    }), [executionMode]);

    // Apply schema constraints to initial nodes
    const parsedInitialNodes = useMemo(() => applySchemaConstraints(initialNodes, workflowSchemaConfig), [initialNodes, workflowSchemaConfig]);

    const [nodes, _setNodes, onNodesChange] = useNodesState(parsedInitialNodes);
    const [edges, _setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const [outputDialogOpen, setOutputDialogOpen] = useState(false);
    const { isValidConnection } = useConnectionValidation();
    const { setSchema, setReadonly } = useWorkflowSchemaContext();

    // Use workflow execution hook when in execution mode
    useWorkflowExecution(workflowId, executionMode);

    useEffect(() => {
        setSchema(workflowSchemaConfig);
    }, [workflowSchemaConfig, setSchema]);

    useEffect(() => {
        setReadonly(executionMode);
    }, [executionMode, setReadonly]);

    // Toggle execution mode
    const toggleExecutionMode = () => {
        setExecutionMode(prev => !prev);
    };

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

            {/* Control Buttons */}
            <div className="fixed top-20 right-4 z-50 flex flex-col gap-2">
                {/* Execution Mode Toggle - only show if workflowId is provided */}
                {workflowId && (
                    <Button
                        onClick={toggleExecutionMode}
                        size="sm"
                        variant={executionMode ? "default" : "outline"}
                        className="gap-2 shadow-lg"
                    >
                        {executionMode ? (
                            <>
                                <Square className="h-4 w-4" />
                                Stop Execution
                            </>
                        ) : (
                            <>
                                <Play className="h-4 w-4" />
                                Run Workflow
                            </>
                        )}
                    </Button>
                )}

                {/* Export Button */}
                <Button
                    onClick={() => setOutputDialogOpen(true)}
                    size="sm"
                    variant="outline"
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

// Wrap Flow with ReactFlowProvider and WorkflowSchemaProvider
export function WorkflowBuilder(props: WorkflowBuilderProps) {
    return (
        <ReactFlowProvider>
            <WorkflowSchemaProvider initialSchema={props.workflowSchemaConfig} initialReadonly={props.defaultExecutionMode}>
                <Flow {...props} />
            </WorkflowSchemaProvider>
        </ReactFlowProvider>
    );
}

