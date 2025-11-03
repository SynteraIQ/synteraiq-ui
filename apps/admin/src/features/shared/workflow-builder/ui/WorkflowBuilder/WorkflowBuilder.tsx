'use client';
import { CustomButtonEdge } from '@/src/features/shared/workflow-builder/edges/CustomButtonEdge';
import { ExecutionEdge } from '@/src/features/shared/workflow-builder/edges/ExecutionEdge';
import { useConnectionValidation } from '@/src/features/shared/workflow-builder/hooks/use-connection-validation';
import { useWorkflowExecution } from '@/src/features/shared/workflow-builder/hooks/use-workflow-execution';
import { DynamicNode } from '@/src/features/shared/workflow-builder/nodes/dynamic/DynamicNode';
import { DynamicGroupNode } from '@/src/features/shared/workflow-builder/nodes/groups/DynamicGroupNode';
import { ConditionalPanel } from '@/src/features/shared/workflow-builder/ui/ConditionalPanel';
import { OutputDialog } from '@/src/features/shared/workflow-builder/ui/OutputDialog/OutputDialog';
import { StepDetailsPanel } from '@/src/features/shared/workflow-builder/ui/StepDetailsPanel';
import { StepPalette } from '@/src/features/shared/workflow-builder/ui/StepPalette/StepPalette';
import { Button, Input } from '@synteraiq/design-system';
import { cn } from '@synteraiq/design-system/utils/cn';
import {
    Background,
    Controls,
    ReactFlow,
    ReactFlowProvider,
    useEdgesState,
    useNodes,
    useNodesState,
    useReactFlow,
    useUpdateNodeInternals,
    type Edge,
    type Node
} from '@xyflow/react';
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, Loader2, Maximize2, Redo, Search, Send, Square, Undo, X, Zap, ZoomIn, ZoomOut } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useFetchWorkflowSteps } from '@/src/features/shared/workflow/api/useFetchWorkflowStatus';
import { WorkflowStatus } from '@/src/features/shared/workflow/model/types';
import { useWorkflowHistory } from '@/src/features/shared/workflow-builder/hooks/use-workflow-history';
import { applySchemaConstraints } from '@/src/features/shared/workflow-builder/model/schema-parser';
import { WorkflowSchema } from '@/src/features/shared/workflow-builder/model/workflow-schema.types';
import { useWorkflowSchemaContext } from '@/src/features/shared/workflow-builder/providers/use-workflow-schema-context';
import { WorkflowSchemaProvider, type NodeActionsCallback } from '@/src/features/shared/workflow-builder/providers/workflow-schema-provider';
import { WorkflowNodeCreator } from '@/src/features/shared/workflow-builder/providers/workflow-node-creator';
import { validateAllNodes } from '@/src/features/shared/workflow-builder/utils/workflow-validation';
import { recalculateLayout } from '@/src/features/shared/workflow-builder/utils/workflow-utils';
import '@xyflow/react/dist/style.css';
import { LayoutDirection } from '../../hooks/use-auto-layout';

/**
 * Workflow step execution status for visualization
 */
export interface WorkflowStepStatus {
    status: WorkflowStatus;
    stepId: string;
    data?: {
        [key: string]: any;
    };
}

interface WorkflowBuilderProps {
    workflowSchemaConfig: WorkflowSchema;
    template: {
        nodes: Node[];
        edges: Edge[];
    };
    /** Optional workflow run ID for execution visualization */
    runningWorkflowId?: string;
    /** Whether to enable execution view mode */
    isRunning?: boolean;
    /** Callback that receives validated nodes and edges for submission */
    onSubmit?: (nodes: Node[], edges: Edge[]) => void;
    /** Callback for saving as draft (no validation) */
    onSaveAsDraft?: (nodes: Node[], edges: Edge[]) => void;
    /** Whether to hide the JSON view (default: false) */
    hideJsonView?: boolean;
    hideAddStepButton?: boolean
    isSubmitting?: boolean;
    isSavingDraft?: boolean;
    /** Callback to generate actions for each node */
    onNodeActions?: NodeActionsCallback;
    /** Callback when a node is selected (receives node and execution data) */
    onSelectNode?: (node: Node, executionData?: WorkflowStepStatus) => void;
    /** Callback when manual trigger is activated */
    onManualTrigger?: (nodeData: Record<string, unknown>) => void;
    /** Node ID to zoom to and highlight temporarily */
    highlightStep?: string;
    /** Optional workflow name to display in canvas header */
    workflowName?: string;
    /** Optional workflow type to display in canvas header */
    workflowType?: string;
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

/**
 * Zoom to a specific node with animation
 * @param nodeId - The ID of the node to zoom to
 * @param getNode - Function to get node by ID
 * @param setCenter - Function to set the center of the viewport
 * @param delay - Delay in ms before zooming (default: 100ms)
 * @returns Cleanup function
 */
function zoomToNode(
    nodeId: string,
    getNode: (id: string) => Node | undefined,
    setCenter: (x: number, y: number, options?: { zoom?: number; duration?: number }) => void,
    delay: number = 100
): () => void {
    console.log(`[zoomToNode] Called with nodeId: ${nodeId}, delay: ${delay}ms`);

    const timeoutId = setTimeout(() => {
        console.log(`[zoomToNode] Timeout fired after ${delay}ms, attempting to get node: ${nodeId}`);

        const node = getNode(nodeId);
        if (!node) {
            console.error(`[zoomToNode] ERROR: Node not found with ID: ${nodeId}`);
            return;
        }

        console.log(`[zoomToNode] Node found:`, {
            id: node.id,
            type: node.type,
            position: node.position,
            measured: node.measured,
            width: node.width,
            height: node.height,
            parentId: node.parentId
        });

        // Calculate absolute position (handles nested nodes)
        const absolutePos = getAbsoluteNodePosition(node, getNode);
        const x = absolutePos.x;
        const y = absolutePos.y;
        const width = node.measured?.width ?? node.width ?? 150;
        const height = node.measured?.height ?? node.height ?? 40;
        const centerX = x + width / 2;
        const centerY = y + height / 2;

        console.log(`[zoomToNode] Calculated zoom position:`, {
            x, y, width, height, centerX, centerY,
            absolutePos,
            relativePos: node.position,
            hasMeasured: !!node.measured
        });

        console.log(`[zoomToNode] Calling setCenter(${centerX}, ${centerY}, { zoom: 1.5, duration: 800 })`);

        // Zoom to the node with animation
        setCenter(centerX, centerY, { zoom: 1.5, duration: 800 });

        console.log(`[zoomToNode] setCenter called successfully`);
    }, delay);

    // Return cleanup function
    return () => {
        console.log(`[zoomToNode] Cleanup called for nodeId: ${nodeId}`);
        clearTimeout(timeoutId);
    };
}

function Flow({ workflowSchemaConfig, template, runningWorkflowId, isRunning = false, onSubmit, onSaveAsDraft, hideJsonView = false, isSubmitting = false, isSavingDraft = false, onNodeActions, onSelectNode, onManualTrigger, highlightStep, hideAddStepButton, workflowName, workflowType }: WorkflowBuilderProps) {
    // Determine if we're in execution view based on isRunning flag
    const isExecutionView = isRunning;

    // Get palette state and controls from context
    const { isPaletteOpen, paletteFilter, paletteCallback, togglePalette, closePalette, pendingZoomNodeId, setPendingZoomNodeId, layoutDirection, setLayoutDirection, openPalette, addNode, isConditionalPanelOpen, selectedConditionalNodeId, closeConditionalPanel } = useWorkflowSchemaContext();

    // Define custom node types outside component to prevent re-renders
    const nodeTypes = {
        approval: DynamicNode,
        group: DynamicGroupNode,
        role: DynamicNode,
        autoApproval: DynamicNode,
        roleApproval: DynamicNode,
        emailNotification: DynamicNode,
        conditional: DynamicNode,
        resizableExample: DynamicNode,
        parentExample: DynamicNode,
        // Trigger nodes
        manualTrigger: DynamicNode,
        eventsTrigger: DynamicNode,
        scheduledTrigger: DynamicNode,
        webhookTrigger: DynamicNode,
    };

    // Define custom edge types - switch based on execution data presence
    const edgeTypes = useMemo(() => ({
        buttonEdge: isExecutionView ? ExecutionEdge : CustomButtonEdge,
    }), [isExecutionView]);

    // Apply schema constraints to template nodes
    const parsedInitialNodes = useMemo(() => applySchemaConstraints(template.nodes, workflowSchemaConfig), [template.nodes, workflowSchemaConfig]);

    const [nodes, setNodes, onNodesChange] = useNodesState(parsedInitialNodes);
    const [edges, _setEdges, onEdgesChange] = useEdgesState(template.edges);
    const [outputDialogOpen, setOutputDialogOpen] = useState(false);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<string[]>([]);
    const [currentSearchIndex, setCurrentSearchIndex] = useState(0);
    const [showSettings, setShowSettings] = useState(false);

    // Highlight search results by updating node classes
    const highlightedNodes = useMemo(() => {
        if (searchResults.length === 0) return nodes;

        return nodes.map(node => {
            const isMatch = searchResults.includes(node.id);
            const isCurrent = searchResults[currentSearchIndex] === node.id;

            return {
                ...node,
                className: cn(
                    node.className,
                    isMatch && 'ring-2 ring-primary/50',
                    isCurrent && 'ring-2 ring-primary shadow-lg'
                )
            };
        });
    }, [nodes, searchResults, currentSearchIndex]);
    const { isValidConnection } = useConnectionValidation();
    const { setSchema, setReadonly, setOnNodeClick, getHandlesForNode } = useWorkflowSchemaContext();
    const { getNodes, getEdges, getNode, setCenter, setNodes: setNodesFlow, setEdges: setEdgesFlow, zoomIn, zoomOut, fitView } = useReactFlow();
    const updateNodeInternals = useUpdateNodeInternals();
    const reactFlowNodes = useNodes(); // Reactive nodes array for zoom detection

    // Initialize history hook (only in builder mode)
    const { canUndo, canRedo, undo, redo, takeSnapshot } = useWorkflowHistory(parsedInitialNodes, template.edges, {
        maxHistorySize: 50,
        debounceMs: 500,
    });

    // Reactive zoom effect - watches for newly added nodes and zooms when they have dimensions
    useEffect(() => {
        if (!pendingZoomNodeId) return;

        console.log(`[WorkflowBuilder] Watching for node to be measured: ${pendingZoomNodeId}`);

        // Find the target node in the reactive nodes array
        const targetNode = reactFlowNodes.find(n => n.id === pendingZoomNodeId);

        if (!targetNode) {
            console.log(`[WorkflowBuilder] Node not found yet: ${pendingZoomNodeId}`);
            return;
        }

        // Check if node has been measured (has dimensions)
        const hasDimensions = !!(targetNode.measured?.width || targetNode.width);

        console.log(`[WorkflowBuilder] Node found:`, {
            id: targetNode.id,
            hasMeasured: !!targetNode.measured,
            measured: targetNode.measured,
            width: targetNode.width,
            height: targetNode.height,
            hasDimensions
        });

        if (!hasDimensions) {
            console.log(`[WorkflowBuilder] Node not measured yet, waiting...`);
            return;
        }

        // Node has dimensions, perform zoom!
        console.log(`[WorkflowBuilder] Node is measured, zooming now!`);

        // Calculate absolute position (handles nested nodes)
        const absolutePos = getAbsoluteNodePosition(targetNode, getNode);
        const x = absolutePos.x;
        const y = absolutePos.y;
        const width = targetNode.measured?.width ?? targetNode.width ?? 150;
        const height = targetNode.measured?.height ?? targetNode.height ?? 40;
        const centerX = x + width / 2;
        const centerY = y + height / 2;

        console.log(`[WorkflowBuilder] Calculated zoom position:`, {
            x, y, width, height, centerX, centerY,
            absolutePos,
            relativePos: targetNode.position
        });

        // Zoom to the node with animation
        setCenter(centerX, centerY, { zoom: 1.5, duration: 800 });

        // Clear the pending zoom state
        setPendingZoomNodeId(null);
        console.log(`[WorkflowBuilder] Zoom complete, cleared pending state`);
    }, [reactFlowNodes, pendingZoomNodeId, getNode, setCenter, setPendingZoomNodeId]);

    // Handle node click - open side panel with selected node
    const handleNodeClickInternal = useCallback((node: Node) => {
        console.log('[WorkflowBuilder] Node clicked:', node.id, node.data);

        // Don't open panel in execution view
        if (isExecutionView) {
            console.log('[WorkflowBuilder] In execution view, calling onSelectNode');
            // Call the external onSelectNode callback if provided
            if (onSelectNode) {
                onSelectNode(node);
            }
            return;
        }

        // Open side panel with the selected node
        console.log('[WorkflowBuilder] Opening side panel for node:', node.id);
        setSelectedNode(node);
        setIsPanelOpen(true);
    }, [isExecutionView, onSelectNode]);

    // Register the node click handler with the context
    useEffect(() => {
        console.log('[WorkflowBuilder] Registering node click handler');
        setOnNodeClick?.(handleNodeClickInternal);
    }, [handleNodeClickInternal, setOnNodeClick]);

    // Close panel handler
    const handleClosePanel = useCallback(() => {
        setIsPanelOpen(false);
        // Delay clearing selectedNode to allow animation to complete
        setTimeout(() => setSelectedNode(null), 300);
    }, []);

    // Fetch workflow status data when runningWorkflowId is provided
    const { data: workflowData } = useFetchWorkflowSteps(runningWorkflowId || null);

    // Transform workflow data to execution status format
    const executionStatusData = useMemo(() => {
        if (!workflowData?.steps || !isExecutionView) return undefined;

        return workflowData.steps.map(step => ({
            status: step.status as WorkflowStatus,
            stepId: step.step_id,
            data: {
                ...step,
                // Include all step data for context
            }
        }));
    }, [workflowData, isExecutionView]);

    // Use workflow execution hook - enabled when execution data is present
    useWorkflowExecution(executionStatusData, isExecutionView);

    // Handle zoom and highlight when highlightStep changes
    useEffect(() => {
        if (!highlightStep) return;

        // Use the reusable zoomToNode function with a longer delay for initial load
        const cleanup = zoomToNode(highlightStep, getNode, setCenter, 1000);

        return cleanup;
    }, [highlightStep, getNode, setCenter]);

    // Sync internal state when template prop changes
    useEffect(() => {
        setNodes(parsedInitialNodes);
    }, [parsedInitialNodes, setNodes]);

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

        // Mark as saved
        setHasUnsavedChanges(false);
        setLastSavedAt(new Date());
    }, [getNodes, getEdges, workflowSchemaConfig, onSubmit]);

    // Handle save as draft (without validation)
    const handleSaveAsDraft = useCallback(() => {
        // Get current nodes and edges from ReactFlow
        const currentNodes = getNodes();
        const currentEdges = getEdges();

        // Call onSaveAsDraft callback without validation
        onSaveAsDraft?.(currentNodes, currentEdges);

        // Mark as saved
        setHasUnsavedChanges(false);
        setLastSavedAt(new Date());
    }, [getNodes, getEdges, onSaveAsDraft]);

    // Track changes to nodes and edges
    useEffect(() => {
        if (!isExecutionView) {
            setHasUnsavedChanges(true);
            // Take snapshot for undo/redo history
            takeSnapshot(nodes, edges);
        }
    }, [nodes, edges, isExecutionView, takeSnapshot]);

    // Auto-save every 30 seconds if there are unsaved changes
    useEffect(() => {
        if (!isExecutionView && onSaveAsDraft && hasUnsavedChanges && !isSavingDraft) {
            const autoSaveInterval = setInterval(() => {
                console.log('[WorkflowBuilder] Auto-saving draft...');
                handleSaveAsDraft();
                toast.success('Draft auto-saved', { duration: 2000 });
            }, 30000); // 30 seconds

            return () => clearInterval(autoSaveInterval);
        }
    }, [isExecutionView, onSaveAsDraft, hasUnsavedChanges, isSavingDraft, handleSaveAsDraft]);

    // Enhanced search functionality
    const handleSearch = useCallback((query: string) => {
        setSearchQuery(query);

        if (!query.trim()) {
            setSearchResults([]);
            setCurrentSearchIndex(0);
            return;
        }

        const currentNodes = getNodes();
        const lowerQuery = query.toLowerCase();

        // Enhanced search: label, node type, description, and field values
        const matches = currentNodes
            .filter(node => {
                const label = String(node.data?.label || '').toLowerCase();
                const nodeType = String(node.data?.nodeType || node.type || '').toLowerCase();
                const description = String(node.data?.description || '').toLowerCase();

                // Search in node schema display name
                const schemaDisplay = workflowSchemaConfig.nodeSchemas[node.type!]?.display?.label?.toLowerCase() || '';

                // Search in field values
                const fieldValues = Object.values(node.data?.fields || {})
                    .map(v => String(v || '').toLowerCase())
                    .join(' ');

                return label.includes(lowerQuery) ||
                    nodeType.includes(lowerQuery) ||
                    description.includes(lowerQuery) ||
                    schemaDisplay.includes(lowerQuery) ||
                    fieldValues.includes(lowerQuery);
            })
            .map(node => node.id);

        setSearchResults(matches);
        setCurrentSearchIndex(0);

        // Zoom to first match
        if (matches.length > 0) {
            const firstMatch = getNode(matches[0]);
            if (firstMatch) {
                const absolutePos = getAbsoluteNodePosition(firstMatch, getNode);
                const width = firstMatch.measured?.width ?? firstMatch.width ?? 150;
                const height = firstMatch.measured?.height ?? firstMatch.height ?? 40;
                setCenter(absolutePos.x + width / 2, absolutePos.y + height / 2, { zoom: 1.5, duration: 800 });
            }
        } else {
            toast.info(`No results found for "${query}"`, { duration: 2000 });
        }
    }, [getNodes, getNode, setCenter, workflowSchemaConfig]);

    // Navigate to next search result
    const handleNextResult = useCallback(() => {
        if (searchResults.length === 0) return;

        const nextIndex = (currentSearchIndex + 1) % searchResults.length;
        setCurrentSearchIndex(nextIndex);

        const targetNode = getNode(searchResults[nextIndex]);
        if (targetNode) {
            const absolutePos = getAbsoluteNodePosition(targetNode, getNode);
            const width = targetNode.measured?.width ?? targetNode.width ?? 150;
            const height = targetNode.measured?.height ?? targetNode.height ?? 40;
            setCenter(absolutePos.x + width / 2, absolutePos.y + height / 2, { zoom: 1.5, duration: 600 });
        }
    }, [searchResults, currentSearchIndex, getNode, setCenter]);

    // Navigate to previous search result
    const handlePrevResult = useCallback(() => {
        if (searchResults.length === 0) return;

        const prevIndex = (currentSearchIndex - 1 + searchResults.length) % searchResults.length;
        setCurrentSearchIndex(prevIndex);

        const targetNode = getNode(searchResults[prevIndex]);
        if (targetNode) {
            const absolutePos = getAbsoluteNodePosition(targetNode, getNode);
            const width = targetNode.measured?.width ?? targetNode.width ?? 150;
            const height = targetNode.measured?.height ?? targetNode.height ?? 40;
            setCenter(absolutePos.x + width / 2, absolutePos.y + height / 2, { zoom: 1.5, duration: 600 });
        }
    }, [searchResults, currentSearchIndex, getNode, setCenter]);

    // Undo/Redo handlers
    const handleUndo = useCallback(() => {
        const previousState = undo();
        if (previousState) {
            setNodesFlow(previousState.nodes);
            setEdgesFlow(previousState.edges);
            toast.success('Undo successful', { duration: 1500 });
        }
    }, [undo, setNodesFlow, setEdgesFlow]);

    const handleRedo = useCallback(() => {
        const nextState = redo();
        if (nextState) {
            setNodesFlow(nextState.nodes);
            setEdgesFlow(nextState.edges);
            toast.success('Redo successful', { duration: 1500 });
        }
    }, [redo, setNodesFlow, setEdgesFlow]);

    // Keyboard shortcuts: Ctrl+F, Ctrl+Z, Ctrl+Shift+Z
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Search shortcut: Ctrl+F or Cmd+F
            if ((e.ctrlKey || e.metaKey) && e.key === 'f' && !e.shiftKey) {
                e.preventDefault();
                const searchInput = document.querySelector('[data-search-input]') as HTMLInputElement;
                if (searchInput) {
                    searchInput.focus();
                    searchInput.select();
                }
                return;
            }

            // Only allow undo/redo in builder mode
            if (!isExecutionView) {
                // Undo shortcut: Ctrl+Z or Cmd+Z
                if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                    e.preventDefault();
                    handleUndo();
                    return;
                }

                // Redo shortcut: Ctrl+Shift+Z or Cmd+Shift+Z
                if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
                    e.preventDefault();
                    handleRedo();
                    return;
                }

                // Redo alternative: Ctrl+Y or Cmd+Y
                if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
                    e.preventDefault();
                    handleRedo();
                    return;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isExecutionView, handleUndo, handleRedo]);

    const updateLayoutDirection = (direction: LayoutDirection) => {
        setLayoutDirection(direction);
        let newNodes = recalculateLayout(reactFlowNodes, edges, workflowSchemaConfig, direction);
        setNodes(newNodes);
        updateNodeInternals(newNodes.map(node => node.id));
        fitView({ duration: 400, padding: 0.2 });
    };

    // Handler to open palette with only trigger nodes
    const handleAddTrigger = useCallback(() => {
        // Get all trigger node types from schema
        const triggerNodeTypes = Object.keys(workflowSchemaConfig.nodeSchemas)
            .filter(nodeType => {
                const nodeSchema = workflowSchemaConfig.nodeSchemas[nodeType];
                return nodeSchema?.display?.category === 'Triggers';
            });

        // Open palette with only trigger nodes
        openPalette(
            (nodeType) => {
                // Create node at center of canvas
                addNode(nodeType, {
                    position: { x: 300, y: 200 },
                });
            },
            {
                allowedNodeTypes: triggerNodeTypes,
                closeOnSelect: true,
            }
        );
    }, [workflowSchemaConfig, openPalette, addNode]);

    useEffect(() => {
        console.log('\n\n[WorkflowBuilder2] Nodes and edges changed:');
        console.log('[WorkflowBuilder2]', { nodes: highlightedNodes, edges });
    }, [highlightedNodes, edges]);

    return (
        <div className="border border-border rounded-lg h-full w-full relative flex flex-col">
            {/* Main Content: Canvas + Palette */}
            <div className="flex-1 flex min-h-0 overflow-hidden">
                {/* Main Canvas */}
                <div className="flex-1 relative">
                    <ReactFlow
                        nodes={highlightedNodes}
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
                        <Background />
                    </ReactFlow>

                    {/* Empty State - Show when no nodes exist */}
                    {!isExecutionView && nodes.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg shadow-lg p-8 max-w-md pointer-events-auto">
                                <div className="flex flex-col items-center text-center space-y-4">
                                    {/* Icon */}
                                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                        <Zap className="h-8 w-8 text-white" />
                                    </div>

                                    {/* Heading */}
                                    <div className="space-y-2">
                                        <h2 className="text-xl font-semibold text-foreground">
                                            Add a Trigger to Start
                                        </h2>
                                        <p className="text-sm text-muted-foreground">
                                            Triggers define when your workflow runs. Choose from manual, event-based, scheduled, or webhook triggers.
                                        </p>
                                    </div>

                                    {/* Button */}
                                    <Button
                                        size="lg"
                                        onClick={handleAddTrigger}
                                        className="gap-2 bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                                    >
                                        <Zap className="h-4 w-4" />
                                        Choose Trigger
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Unified Top Toolbar - Compact layout */}
                    {!isExecutionView && (
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-3">
                            {/* Left section: Auto-save + Undo/Redo */}
                            <div className="flex items-center gap-2">
                                {/* Auto-save indicator */}
                                <div className="bg-background/95 backdrop-blur-sm px-2.5 py-1 rounded-md border border-border text-xs flex items-center gap-1.5 shadow-sm">
                                    {hasUnsavedChanges ? (
                                        <>
                                            <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                                            <span className="text-muted-foreground">Unsaved</span>
                                        </>
                                    ) : lastSavedAt ? (
                                        <>
                                            <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                                            <span className="text-muted-foreground">
                                                {new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </>
                                    ) : null}
                                </div>

                                {/* Undo/Redo buttons */}
                                <div className="bg-background/95 backdrop-blur-sm rounded-md border border-border flex items-center shadow-sm">
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={handleUndo}
                                        disabled={!canUndo}
                                        className="h-7 w-7 p-0 rounded-r-none border-r"
                                        title="Undo (Ctrl+Z)"
                                    >
                                        <Undo className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={handleRedo}
                                        disabled={!canRedo}
                                        className="h-7 w-7 p-0 rounded-l-none"
                                        title="Redo (Ctrl+Shift+Z)"
                                    >
                                        <Redo className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </div>

                            {/* Center section: Search bar */}
                            <div className="flex-1 max-w-md">
                                <div className="bg-background/95 backdrop-blur-sm rounded-md border border-border flex items-center gap-1.5 px-2.5 py-1 shadow-sm">
                                    <Search className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                                    <Input
                                        data-search-input
                                        type="text"
                                        placeholder="Search by name, type, or field values... (Ctrl+F)"
                                        value={searchQuery}
                                        onChange={(e) => handleSearch(e.target.value)}
                                        className="h-7 flex-1 min-w-0 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent text-sm px-0 placeholder:text-muted-foreground/60"
                                    />
                                    {searchQuery && (
                                        <>
                                            <div className="flex items-center gap-1 px-1.5 py-0.5 bg-muted rounded text-xs text-muted-foreground flex-shrink-0">
                                                {searchResults.length > 0 ? (
                                                    <span>{currentSearchIndex + 1}/{searchResults.length}</span>
                                                ) : (
                                                    <span>0</span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-0.5 flex-shrink-0">
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={handlePrevResult}
                                                    disabled={searchResults.length === 0}
                                                    className="h-6 w-6 p-0"
                                                >
                                                    <ChevronLeft className="h-3 w-3" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={handleNextResult}
                                                    disabled={searchResults.length === 0}
                                                    className="h-6 w-6 p-0"
                                                >
                                                    <ChevronRight className="h-3 w-3" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => {
                                                        setSearchQuery('');
                                                        setSearchResults([]);
                                                        setCurrentSearchIndex(0);
                                                    }}
                                                    className="h-6 w-6 p-0"
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Right section: Workflow info + Controls */}
                            <div className="flex items-center gap-2">
                                {/* Zoom controls */}
                                <div className="bg-background/95 backdrop-blur-sm rounded-md border border-border flex items-center shadow-sm">
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => zoomOut({ duration: 200 })}
                                        className="h-7 w-7 p-0 rounded-r-none border-r"
                                        title="Zoom Out"
                                    >
                                        <ZoomOut className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => zoomIn({ duration: 200 })}
                                        className="h-7 w-7 p-0 rounded-none border-r"
                                        title="Zoom In"
                                    >
                                        <ZoomIn className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => fitView({ duration: 400, padding: 0.2 })}
                                        className="h-7 w-7 p-0 rounded-l-none"
                                        title="Fit to View"
                                    >
                                        <Maximize2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>

                                {/* Layout direction toggle */}
                                {!isExecutionView && (
                                    <div className="bg-background/95 backdrop-blur-sm rounded-md border border-border flex items-center shadow-sm">
                                        <Button
                                            size="sm"
                                            variant={layoutDirection === 'down' ? 'default' : 'ghost'}
                                            onClick={() => {
                                                updateLayoutDirection('down');
                                            }}
                                            className="h-7 px-2 rounded-r-none border-r text-xs"
                                            title="Vertical Layout"
                                        >
                                            <ArrowDown className="h-3.5 w-3.5 mr-1" />
                                            Vertical
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant={layoutDirection === 'right' ? 'default' : 'ghost'}
                                            onClick={() => {
                                                updateLayoutDirection('right');
                                            }}
                                            className="h-7 px-2 rounded-l-none text-xs"
                                            title="Horizontal Layout"
                                        >
                                            <ArrowRight className="h-3.5 w-3.5 mr-1" />
                                            Horizontal
                                        </Button>
                                    </div>
                                )}

                                {/* Workflow info */}
                                {(workflowName || workflowType) && (
                                    <div className="bg-background/95 backdrop-blur-sm px-3 py-1.5 rounded-md border border-border shadow-sm">
                                        <div className="flex flex-col items-end gap-0.5">
                                            {workflowName && (
                                                <span className="text-sm font-medium text-foreground truncate max-w-[200px]" title={workflowName}>
                                                    {workflowName}
                                                </span>
                                            )}
                                            {workflowType && (
                                                <span className="text-xs text-muted-foreground">
                                                    {workflowType}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Bottom action buttons - Save Draft and Submit */}
                    {!isExecutionView && (onSaveAsDraft || onSubmit) && (
                        <div className="absolute bottom-4 right-4 flex gap-2">
                            {/* Save as Draft Button */}
                            {onSaveAsDraft && (
                                <Button
                                    onClick={handleSaveAsDraft}
                                    size="default"
                                    variant="outline"
                                    disabled={isSavingDraft}
                                    className="gap-2"
                                >
                                    {isSavingDraft ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Square className="h-4 w-4" />
                                            Save Draft
                                        </>
                                    )}
                                </Button>
                            )}

                            {/* Submit Button */}
                            {onSubmit && (
                                <Button
                                    onClick={handleSubmit}
                                    size="default"
                                    disabled={isSubmitting}
                                    className="gap-2"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="h-4 w-4" />
                                            Submit
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    )}

                    {/* Output Dialog */}
                    <OutputDialog
                        open={outputDialogOpen}
                        onOpenChange={setOutputDialogOpen}
                        nodes={nodes}
                        edges={edges}
                    />
                </div>

                {/* Step Palette - Show only when isPaletteOpen is true */}
                {!isExecutionView && isPaletteOpen && !hideAddStepButton && (
                    <StepPalette
                        onAddStep={paletteCallback || ((nodeType) => {
                            console.log('[WorkflowBuilder] StepPalette fallback - this should not be used');
                        })}
                        allowedNodeTypes={paletteFilter?.allowedNodeTypes}
                        blockedNodeTypes={paletteFilter?.blockedNodeTypes}
                        closeOnSelect={paletteFilter?.closeOnSelect}
                        blockedNodeCategories={paletteFilter?.blockedNodeCategories}
                    />
                )}
            </div>

            {/* Step Details Panel - Slides in from right */}
            <StepDetailsPanel
                selectedNode={selectedNode}
                isOpen={isPanelOpen}
                onClose={handleClosePanel}
            />

            {/* Conditional Panel - Slides in from right */}
            <ConditionalPanel
                nodeId={selectedConditionalNodeId}
                isOpen={isConditionalPanelOpen}
                onClose={closeConditionalPanel}
            />
        </div>
    );
}

// Wrap Flow with ReactFlowProvider, WorkflowSchemaProvider, and WorkflowNodeCreator
export function WorkflowBuilder(props: WorkflowBuilderProps) {
    return (
        <ReactFlowProvider>
            <WorkflowSchemaProvider
                initialSchema={props.workflowSchemaConfig}
                initialReadonly={false}
                onNodeActions={props.onNodeActions}
                onSelectNode={props.onSelectNode}
                onManualTrigger={props.onManualTrigger}
            >
                <WorkflowNodeCreator>
                    <Flow {...props} />
                </WorkflowNodeCreator>
            </WorkflowSchemaProvider>
        </ReactFlowProvider>
    );
}

