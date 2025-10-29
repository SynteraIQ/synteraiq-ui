'use client';
import { CustomButtonEdge } from '@/src/features/workflow-builder/edges/CustomButtonEdge';
import { ExecutionEdge } from '@/src/features/workflow-builder/edges/ExecutionEdge';
import { useConnectionValidation } from '@/src/features/workflow-builder/hooks/use-connection-validation';
import { useWorkflowExecution } from '@/src/features/workflow-builder/hooks/use-workflow-execution';
import { DynamicNode } from '@/src/features/workflow-builder/nodes/dynamic/DynamicNode';
import { DynamicGroupNode } from '@/src/features/workflow-builder/nodes/groups/DynamicGroupNode';
import { OutputDialog } from '@/src/features/workflow-builder/ui/OutputDialog/OutputDialog';
import { StepDetailsPanel } from '@/src/features/workflow-builder/ui/StepDetailsPanel';
import { StepPalette } from '@/src/features/workflow-builder/ui/StepPalette/StepPalette';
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
    type Edge,
    type Node
} from '@xyflow/react';
import { ChevronLeft, ChevronRight, Loader2, Maximize2, Redo, Search, Send, Square, Undo, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { WorkflowStepStatus } from '@/src/features/workflow-builder/api/use-fetch-workflow-running-status';
import { useWorkflowHistory } from '@/src/features/workflow-builder/hooks/use-workflow-history';
import { applySchemaConstraints } from '@/src/features/workflow-builder/model/schema-parser';
import { WorkflowSchema } from '@/src/features/workflow-builder/model/workflow-schema.types';
import { useWorkflowSchemaContext } from '@/src/features/workflow-builder/providers/use-workflow-schema-context';
import { WorkflowSchemaProvider, type NodeActionsCallback } from '@/src/features/workflow-builder/providers/workflow-schema-provider';
import { createNodeFromStepType } from '@/src/features/workflow-builder/utils/template-generator';
import { recalculateLayout } from '@/src/features/workflow-builder/utils/workflow-utils';
import { validateAllNodes } from '@/src/features/workflow-builder/utils/workflow-validation';
import '@xyflow/react/dist/style.css';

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
    hideAddStepButton?: boolean
    isSubmitting?: boolean;
    isSavingDraft?: boolean;
    /** Callback to generate actions for each node */
    onNodeActions?: NodeActionsCallback;
    /** Callback when a node is selected (receives node and execution data) */
    onSelectNode?: (node: Node, executionData?: WorkflowStepStatus) => void;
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

function Flow({ workflowSchemaConfig, template, executionStatusData, onSubmit, onSaveAsDraft, hideJsonView = false, isSubmitting = false, isSavingDraft = false, onNodeActions, onSelectNode, highlightStep, hideAddStepButton, workflowName, workflowType }: WorkflowBuilderProps) {
    // Determine if we're in execution view based on data presence
    const isExecutionView = !!executionStatusData && executionStatusData.length > 0;

    // Get palette state and controls from context
    const { isPaletteOpen, paletteFilter, paletteCallback, togglePalette, closePalette, pendingZoomNodeId, setPendingZoomNodeId } = useWorkflowSchemaContext();

    // Define custom node types outside component to prevent re-renders
    const nodeTypes = {
        approval: DynamicNode,
        group: DynamicGroupNode,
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

    // Handle adding a step from the palette
    const handleAddStep = useCallback((stepType: string) => {
        const currentNodes = getNodes();
        const currentEdges = getEdges();

        // Create new node with temporary position (will be recalculated)
        const newNode = createNodeFromStepType(stepType, {
            x: 400,
            y: 200,
        });

        // Apply schema constraints to the new node
        const constrainedNode = applySchemaConstraints([newNode], workflowSchemaConfig)[0];

        // Get node schemas and handles
        const newNodeSchema = workflowSchemaConfig.nodeSchemas[stepType];
        const newNodeHandles = getHandlesForNode(stepType);
        const newNodeSourceHandle = newNodeHandles?.find(h => h.type === 'source');
        const newNodeTargetHandle = newNodeHandles?.find(h => h.type === 'target');

        if (!newNodeTargetHandle || !newNodeSourceHandle) {
            console.warn('New node missing required handles');
            // Fallback: just add the node at the end
            _setNodes((nodes) => [...nodes, constrainedNode]);
            toast.success(`Added ${workflowSchemaConfig.nodeSchemas[stepType]?.display.label || stepType}`);
            closePalette();

            // Zoom to the newly added node
            console.log(`[handleAddStep] PATH 1 (missing handles): About to zoom to node ${constrainedNode.id}`);
            zoomToNode(constrainedNode.id, getNode, setCenter, 3000);

            return;
        }

        // Find terminal node: a node that is a target but not a source (has incoming but no outgoing edges)
        const sourceNodeIds = new Set(currentEdges.map(e => e.source));
        const targetNodeIds = new Set(currentEdges.map(e => e.target));

        // Terminal nodes are those that appear as targets but never as sources
        const terminalNodeIds = Array.from(targetNodeIds).filter(id => !sourceNodeIds.has(id));

        if (terminalNodeIds.length === 0) {
            // No terminal node found - either empty workflow or all nodes connect forward
            // Add node at the end of the longest chain
            let maxY = 100;
            let lastNodeId: string | null = null;
            currentNodes.forEach(node => {
                const nodeBottom = node.position.y + (node.height || 100);
                if (nodeBottom > maxY) {
                    maxY = nodeBottom;
                    lastNodeId = node.id;
                }
            });

            if (lastNodeId) {
                const lastNode = currentNodes.find(n => n.id === lastNodeId);
                const lastNodeSchema = workflowSchemaConfig.nodeSchemas[lastNode!.type!];
                const lastNodeHandles = lastNode?.type ? getHandlesForNode(lastNode.type) : [];
                const sourceHandle = lastNodeHandles?.find(h => h.type === 'source');

                if (sourceHandle) {
                    // Add edge and node normally
                    const newEdge: Edge = {
                        id: `e-${lastNodeId}-${constrainedNode.id}`,
                        source: lastNodeId,
                        target: constrainedNode.id,
                        type: 'buttonEdge',
                        sourceHandle: sourceHandle.id,
                        targetHandle: newNodeTargetHandle.id,
                    };

                    _setEdges((edges) => [...edges, newEdge]);
                }
            }

            _setNodes((nodes) => [...nodes, constrainedNode]);
            toast.success(`Added ${workflowSchemaConfig.nodeSchemas[stepType]?.display.label || stepType}`);
            closePalette();

            // Zoom to the newly added node
            console.log(`[handleAddStep] PATH 2 (no terminal): About to zoom to node ${constrainedNode.id}`);
            zoomToNode(constrainedNode.id, getNode, setCenter, 500);

            return;
        }

        // Use the first terminal node found
        const terminalNodeId = terminalNodeIds[0];

        // Find the edge connecting to the terminal node
        const edgeToTerminal = currentEdges.find(e => e.target === terminalNodeId);

        if (!edgeToTerminal) {
            console.warn('Terminal node has no incoming edge');
            // Fallback: add at the end
            _setNodes((nodes) => [...nodes, constrainedNode]);
            toast.success(`Added ${workflowSchemaConfig.nodeSchemas[stepType]?.display.label || stepType}`);
            closePalette();

            // Zoom to the newly added node
            console.log(`[handleAddStep] PATH 3 (no incoming edge): About to zoom to node ${constrainedNode.id}`);
            zoomToNode(constrainedNode.id, getNode, setCenter, 3000);

            return;
        }

        const beforeLastNodeId = edgeToTerminal.source;

        console.log('🔄 Inserting node before terminal', {
            terminalNodeId,
            beforeLastNodeId,
            newNodeId: constrainedNode.id,
        });

        // Update edges: remove old edge and create two new edges
        _setEdges((edges) => {
            // Remove the old edge (beforeLast -> terminal)
            const filteredEdges = edges.filter(e => e.id !== edgeToTerminal.id);

            // Create edge: beforeLast -> newNode
            const edge1: Edge = {
                id: `e-${beforeLastNodeId}-${constrainedNode.id}`,
                source: beforeLastNodeId,
                target: constrainedNode.id,
                type: 'buttonEdge',
                sourceHandle: edgeToTerminal.sourceHandle,
                targetHandle: newNodeTargetHandle.id,
            };

            // Create edge: newNode -> terminal
            const edge2: Edge = {
                id: `e-${constrainedNode.id}-${terminalNodeId}`,
                source: constrainedNode.id,
                target: terminalNodeId,
                type: 'buttonEdge',
                sourceHandle: newNodeSourceHandle.id,
                targetHandle: edgeToTerminal.targetHandle,
            };

            const updatedEdges = [...filteredEdges, edge1, edge2];

            // Update nodes with recalculated layout
            _setNodes((nodes) => {
                const nodesWithNew = [...nodes, constrainedNode];

                // Recalculate entire layout to fix positions
                return recalculateLayout(nodesWithNew, updatedEdges, workflowSchemaConfig, constrainedNode.id);
            });

            return updatedEdges;
        });

        toast.success(`Added ${workflowSchemaConfig.nodeSchemas[stepType]?.display.label || stepType}`);

        // Close the palette after adding a step
        closePalette();

        // Zoom to the newly added node
        console.log(`[handleAddStep] PATH 4 (main path): About to zoom to node ${constrainedNode.id}`);
        zoomToNode(constrainedNode.id, getNode, setCenter, 500);
    }, [getNodes, getEdges, _setNodes, _setEdges, workflowSchemaConfig, closePalette, getNode, setCenter]);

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
                        <Controls showInteractive={false} showFitView={false} />
                        <Background />
                    </ReactFlow>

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
                        onAddStep={paletteCallback || handleAddStep}
                        allowedNodeTypes={paletteFilter?.allowedNodeTypes}
                        blockedNodeTypes={paletteFilter?.blockedNodeTypes}
                        closeOnSelect={paletteFilter?.closeOnSelect}
                    />
                )}
            </div>

            {/* Step Details Panel - Slides in from right */}
            <StepDetailsPanel
                selectedNode={selectedNode}
                isOpen={isPanelOpen}
                onClose={handleClosePanel}
            />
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

