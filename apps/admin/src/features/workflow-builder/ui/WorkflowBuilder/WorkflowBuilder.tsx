'use client';
import { useConnectionValidation } from '@/src/features/workflow-builder/hooks/use-connection-validation';
import { useWorkflowExecution } from '@/src/features/workflow-builder/hooks/use-workflow-execution';
import { DynamicGroupNode } from '@/src/features/workflow-builder/nodes/groups/DynamicGroupNode';
import { DynamicNode } from '@/src/features/workflow-builder/nodes/dynamic/DynamicNode';
import { CustomButtonEdge } from '@/src/features/workflow-builder/edges/CustomButtonEdge';
import { ExecutionEdge } from '@/src/features/workflow-builder/edges/ExecutionEdge';
import { OutputDialog } from '@/src/features/workflow-builder/ui/OutputDialog/OutputDialog';
import { StepPalette } from '@/src/features/workflow-builder/ui/StepPalette/StepPalette';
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
import { FileJson, Loader2, Play, Send, Square } from 'lucide-react';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { toast } from 'sonner';

import '@xyflow/react/dist/style.css';
import { WorkflowSchema } from '@/src/features/workflow-builder/model/workflow-schema.types';
import { useWorkflowSchemaContext } from '@/src/features/workflow-builder/providers/use-workflow-schema-context';
import { WorkflowSchemaProvider, type NodeActionsCallback } from '@/src/features/workflow-builder/providers/workflow-schema-provider';
import { applySchemaConstraints } from '@/src/features/workflow-builder/model/schema-parser';
import { validateAllNodes } from '@/src/features/workflow-builder/utils/workflow-validation';
import { WorkflowStepStatus } from '@/src/features/workflow-builder/api/use-fetch-workflow-running-status';
import { createNodeFromStepType } from '@/src/features/workflow-builder/utils/template-generator';

interface WorkflowBuilderProps {
    workflowSchemaConfig: WorkflowSchema;
    template: {
        nodes: Node[];
        edges: Edge[];
    };
    /** Optional execution status data for visualization */
    executionStatusData?: WorkflowStepStatus[];
    /** Callback that receives validated nodes and edges for submission */
    onSubmit?: (nodes: Node[], edges: Edge[]) => void;
    /** Callback for saving as draft (no validation) */
    onSaveAsDraft?: (nodes: Node[], edges: Edge[]) => void;
    /** Whether to hide the JSON view (default: false) */
    hideJsonView?: boolean;
    isSubmitting?: boolean;
    isSavingDraft?: boolean;
    /** Callback to generate actions for each node */
    onNodeActions?: NodeActionsCallback;
    /** Callback when a node is selected (receives node and execution data) */
    onSelectNode?: (node: Node, executionData?: WorkflowStepStatus) => void;
    /** Node ID to zoom to and highlight temporarily */
    highlightStep?: string;
}

/**
 * Calculate absolute position of a node by walking up the parent chain
 * and accumulating positions. This handles nodes inside parent containers.
 */
function getAbsoluteNodePosition(
    node: Node,
    getNode: (id: string) => Node | undefined
): { x: number; y: number } {
    let x = node.position.x;
    let y = node.position.y;
    let currentNode = node;

    // Walk up the parent chain and accumulate positions
    while (currentNode.parentId) {
        const parent = getNode(currentNode.parentId);
        if (!parent) break;
        x += parent.position.x;
        y += parent.position.y;
        currentNode = parent;
    }

    return { x, y };
}

function Flow({ workflowSchemaConfig, template, executionStatusData, onSubmit, onSaveAsDraft, hideJsonView = false, isSubmitting = false, isSavingDraft = false, onNodeActions, onSelectNode, highlightStep }: WorkflowBuilderProps) {
    // Determine if we're in execution view based on data presence
    const isExecutionView = !!executionStatusData && executionStatusData.length > 0;

    // Define custom node types outside component to prevent re-renders
    const nodeTypes = {
        approval: DynamicNode,
        sequential: DynamicGroupNode,
        parallel: DynamicGroupNode,
        start: DynamicNode,
        role: DynamicNode,
        end: DynamicNode,
        autoApproval: DynamicNode,
        roleApproval: DynamicNode,
        emailNotification: DynamicNode,
        conditional: DynamicNode,
        resizableExample: DynamicNode,
        parentExample: DynamicNode
    };

    // Define custom edge types - switch based on execution data presence
    const edgeTypes = useMemo(() => ({
        buttonEdge: isExecutionView ? ExecutionEdge : CustomButtonEdge,
    }), [isExecutionView]);

    // Apply schema constraints to template nodes
    const parsedInitialNodes = useMemo(() => applySchemaConstraints(template.nodes, workflowSchemaConfig), [template.nodes, workflowSchemaConfig]);

    const [nodes, _setNodes, onNodesChange] = useNodesState(parsedInitialNodes);
    const [edges, _setEdges, onEdgesChange] = useEdgesState(template.edges);
    const [outputDialogOpen, setOutputDialogOpen] = useState(false);
    const { isValidConnection } = useConnectionValidation();
    const { setSchema, setReadonly } = useWorkflowSchemaContext();
    const { getNodes, getEdges, getNode, setCenter } = useReactFlow();

    // Handle adding a step from the palette
    const handleAddStep = useCallback((stepType: string) => {
        const currentNodes = getNodes();

        // Calculate position: place below the last node
        let maxY = 100; // Start below header
        let lastNodeId: string | null = null;
        currentNodes.forEach(node => {
            const nodeBottom = node.position.y + (node.height || 100);
            if (nodeBottom > maxY) {
                maxY = nodeBottom;
                lastNodeId = node.id;
            }
        });

        // Create new node with vertical offset
        const newNode = createNodeFromStepType(stepType, {
            x: 400, // Center horizontally
            y: maxY + 100, // Add spacing below last node
        });

        // Apply schema constraints to the new node
        const constrainedNode = applySchemaConstraints([newNode], workflowSchemaConfig)[0];

        // Create edge from last node to new node (if there is a last node)
        if (lastNodeId) {
            const lastNode = currentNodes.find(n => n.id === lastNodeId);
            if (lastNode?.type) {
                // Get the node schema to find the correct handles
                const lastNodeSchema = workflowSchemaConfig.nodeSchemas[lastNode.type];
                const newNodeSchema = workflowSchemaConfig.nodeSchemas[stepType];

                // Find source handle (from last node)
                const sourceHandle = lastNodeSchema?.handles?.find(h => h.type === 'source');
                // Find target handle (to new node)
                const targetHandle = newNodeSchema?.handles?.find(h => h.type === 'target');

                if (sourceHandle && targetHandle) {
                    const newEdge: Edge = {
                        id: `${lastNode.id}-${constrainedNode.id}`,
                        source: lastNode.id,
                        target: constrainedNode.id,
                        type: 'buttonEdge',
                        sourceHandle: sourceHandle.id,
                        targetHandle: targetHandle.id,
                    };

                    // Add edge to canvas
                    _setEdges((edges) => [...edges, newEdge]);
                }
            }
        }

        // Add node to canvas
        _setNodes((nodes) => [...nodes, constrainedNode]);

        toast.success(`Added ${workflowSchemaConfig.nodeSchemas[stepType]?.display.label || stepType}`);
    }, [getNodes, _setNodes, _setEdges, workflowSchemaConfig]);

    // Use workflow execution hook - enabled when execution data is present
    useWorkflowExecution(executionStatusData, isExecutionView);

    // Handle zoom and highlight when highlightStep changes
    useEffect(() => {
        if (!highlightStep) return;

        let highlightTimeout: NodeJS.Timeout | null = null;

        // Delay to ensure React Flow has rendered and calculated positions
        const initTimeout = setTimeout(() => {
            const node = getNode(highlightStep);
            if (!node) {
                console.warn('Node not found:', highlightStep);
                return;
            }

            // Calculate absolute position (handles nested nodes)
            const absolutePos = getAbsoluteNodePosition(node, getNode);
            const x = absolutePos.x;
            const y = absolutePos.y;
            const width = node.measured?.width ?? node.width ?? 150;
            const height = node.measured?.height ?? node.height ?? 40;
            const centerX = x + width / 2;
            const centerY = y + height / 2;

            console.log('Zooming to node:', highlightStep, { x, y, width, height, centerX, centerY, absolutePos, relativePos: node.position });

            // Zoom to the node with animation
            setCenter(centerX, centerY, { zoom: 1.5, duration: 800 });

        }, 1000); // 100ms delay to let React Flow initialize

        // Cleanup both timeouts on unmount or when highlightStep changes
        return () => {
            clearTimeout(initTimeout);
            if (highlightTimeout) clearTimeout(highlightTimeout);
        };
    }, [highlightStep, template.nodes]);

    // Sync internal state when template prop changes
    useEffect(() => {
        _setNodes(parsedInitialNodes);
    }, [parsedInitialNodes, _setNodes]);

    useEffect(() => {
        _setEdges(template.edges);
    }, [template.edges, _setEdges]);

    useEffect(() => {
        setSchema(workflowSchemaConfig);
    }, [workflowSchemaConfig, setSchema]);

    useEffect(() => {
        setReadonly(isExecutionView);
    }, [isExecutionView, setReadonly]);

    // Handle workflow submission (with validation)
    const handleSubmit = useCallback(() => {
        // Get current nodes and edges from ReactFlow
        const currentNodes = getNodes();
        const currentEdges = getEdges();

        // Validate all nodes
        const isValid = validateAllNodes(currentNodes, workflowSchemaConfig);

        if (!isValid) {
            toast.error('Please complete all required fields in the workflow');
            return;
        }

        // Call onSubmit callback with validated nodes and edges
        onSubmit?.(currentNodes, currentEdges);
    }, [getNodes, getEdges, workflowSchemaConfig, onSubmit]);

    // Handle save as draft (without validation)
    const handleSaveAsDraft = useCallback(() => {
        // Get current nodes and edges from ReactFlow
        const currentNodes = getNodes();
        const currentEdges = getEdges();

        // Call onSaveAsDraft callback without validation
        onSaveAsDraft?.(currentNodes, currentEdges);
    }, [getNodes, getEdges, onSaveAsDraft]);

    return (
        <div className="border border-border rounded-lg h-full w-full relative flex flex-col">
            {/* Main Content: Canvas + Palette */}
            <div className="flex-1 flex min-h-0">
                {/* Main Canvas */}
                <div className="flex-1 relative">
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
                        <Controls showInteractive={false} showFitView={false} />
                        <Background />
                    </ReactFlow>

                    {/* right side control buttons */}
                    <div className="absolute top-4 right-4 z-50 flex flex-col gap-2">
                        {/* Export Button - subtle, for debugging */}
                        {!hideJsonView && (
                            <Button
                                onClick={() => setOutputDialogOpen(true)}
                                size="sm"
                                variant="ghost"
                                className="gap-2"
                            >
                                <FileJson className="h-4 w-4" />
                                JSON
                            </Button>
                        )}
                    </div>

                    {/* Output Dialog */}
                    <OutputDialog
                        open={outputDialogOpen}
                        onOpenChange={setOutputDialogOpen}
                        nodes={nodes}
                        edges={edges}
                    />
                </div>

                {/* Step Palette - Always visible on the right (only in builder mode) */}
                {!isExecutionView && (
                    <StepPalette onAddStep={handleAddStep} />
                )}
            </div>

            {/* Action Toolbar - Fixed at bottom, outside canvas */}
            {(onSubmit || onSaveAsDraft) && !isExecutionView && (
                <div className="border-t border-border bg-background px-6 py-3 flex items-center justify-end gap-3">
                    {/* Save as Draft Button */}
                    {onSaveAsDraft && (
                        <Button
                            onClick={handleSaveAsDraft}
                            size="sm"
                            variant="outline"
                            className="gap-2"
                            disabled={isSavingDraft}
                        >
                            <FileJson className="h-4 w-4" />
                            Save as Draft
                            {isSavingDraft && <Loader2 className="h-4 w-4 animate-spin" />}
                        </Button>
                    )}

                    {/* Publish Button */}
                    {onSubmit && (
                        <Button
                            onClick={handleSubmit}
                            size="sm"
                            variant="default"
                            className="gap-2"
                            disabled={isSubmitting}
                        >
                            <Send className="h-4 w-4" />
                            Publish
                            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}

// Wrap Flow with ReactFlowProvider and WorkflowSchemaProvider
export function WorkflowBuilder(props: WorkflowBuilderProps) {
    return (
        <ReactFlowProvider>
            <WorkflowSchemaProvider
                initialSchema={props.workflowSchemaConfig}
                initialReadonly={false}
                onNodeActions={props.onNodeActions}
                onSelectNode={props.onSelectNode}
            >
                <Flow {...props} />
            </WorkflowSchemaProvider>
        </ReactFlowProvider>
    );
}

