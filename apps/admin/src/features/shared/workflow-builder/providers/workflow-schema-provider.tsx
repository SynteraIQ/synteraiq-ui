'use client';
import { createContext, useState, useMemo, useCallback, type ReactNode } from 'react';
import { type Node, type Edge, useReactFlow } from '@xyflow/react';
import {
    WorkflowSchema,
    NodeSchema,
    HandleSchema,
    NodeDataSchema,
    NodeType,
} from '../model/workflow-schema.types';
import { applySchemaConstraints } from '../model/schema-parser';
import {
    calculateNodePosition,
    createNodeWithConstraints,
    generateNodeId,
    recalculateLayout
} from '../utils/workflow-utils';
import {
    calculateRequiredGroupWidth,
    calculateRequiredGroupHeight,
    getGroupLayoutConfig,
    getChildNodes,
    updateGroupDimensionsAndCenter,
} from '../nodes/groups/group-node.utils';
import { LayoutDirection } from '../hooks/use-auto-layout';

/** Node action definition */
export interface NodeAction {
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    variant?: 'default' | 'destructive';
    disabled?: boolean;
    disabledReason?: string;
}

/** Callback to generate actions for a node with optional execution data */
export type NodeActionsCallback = (node: Node, executionData?: any) => NodeAction[];

/** Callback when a node is selected */
export type NodeSelectCallback = (node: Node, executionData?: any) => void;

/** Callback when a node is clicked */
export type NodeClickCallback = (node: Node) => void;

/** Callback when manual trigger is activated */
export type ManualTriggerCallback = (nodeData: Record<string, unknown>) => void;

/** Palette filter configuration */
export interface PaletteFilter {
    allowedNodeTypes?: NodeType[];
    blockedNodeTypes?: NodeType[];
    closeOnSelect?: boolean;
    blockedNodeCategories?: string[];
}

/** Options for adding a node to the workflow */
export interface AddNodeOptions {
    // Edge-based addition (workflow nodes)
    sourceNodeId?: string;      // If provided, connect via edge
    sourceHandleId?: string;

    // Branching behavior
    parallelBranch?: boolean;   // If true, create parallel branch instead of series insertion

    // Parent-based addition (first child in group)
    parentId?: string;          // If provided without sourceNodeId, add as first child

    // Common options
    position?: { x: number; y: number };
    initialData?: Record<string, unknown>;
}

/** Options for creating a group node */
export interface AddGroupOptions {
    sourceNodeId?: string;
    sourceHandleId?: string;
    position?: { x: number; y: number };
    label?: string;
}

export interface WorkflowSchemaContextValue {
    schema: WorkflowSchema | null;
    readonly: boolean;
    onNodeActions?: NodeActionsCallback;
    onSelectNode?: NodeSelectCallback;
    onNodeClick?: NodeClickCallback;
    onManualTrigger?: ManualTriggerCallback;
    setSchema: (schema: WorkflowSchema) => void;
    setReadonly: (readonly: boolean) => void;
    setOnNodeClick: (callback: NodeClickCallback | undefined) => void;
    getNodeSchema: (nodeType: string) => NodeSchema | undefined;
    getHandlesForNode: (nodeType: string) => HandleSchema[];
    getHandlesForNodeInstance: (node: Node) => HandleSchema[];
    getConstraints: (nodeType: string) => NodeSchema['constraints'] | undefined;
    getDataSchema: (nodeType: string) => NodeDataSchema | undefined;
    getDefaultData: (nodeType: string) => Record<string, unknown> | undefined;
    getDisplayInfo: (nodeType: string) => NodeSchema['display'] | undefined;
    getConfigDataSchema: (nodeType: string) => NodeDataSchema | undefined;
    isGroup: (nodeType: string) => boolean;
    getAllowedChildrenTypes: (nodeType: string) => string[];
    getBlockedChildrenTypes: (nodeType: string) => string[];
    getEmptyStateMessage: (nodeType: string) => string | undefined;
    isLabelEditable: (nodeType: string) => boolean;
    // Palette state management
    isPaletteOpen: boolean;
    paletteFilter: PaletteFilter | null;
    paletteCallback: ((nodeType: NodeType) => void) | null;
    openPalette: (callback: (nodeType: NodeType) => void, filter?: PaletteFilter) => void;
    closePalette: () => void;
    togglePalette: () => void;
    // Conditional panel state management
    isConditionalPanelOpen: boolean;
    selectedConditionalNodeId: string | null;
    openConditionalPanel: (nodeId: string) => void;
    closeConditionalPanel: () => void;
    // Zoom state management
    pendingZoomNodeId: string | null;
    setPendingZoomNodeId: (nodeId: string | null) => void;
    // Layout direction state management
    layoutDirection: LayoutDirection;
    setLayoutDirection: (direction: LayoutDirection) => void;
    // Node creation methods
    addNode: (nodeType: NodeType, options?: AddNodeOptions) => void;
    addGroup: (options?: AddGroupOptions) => void;
    // Internal methods to inject ReactFlow implementations
    setAddNode: (impl: (nodeType: NodeType, options?: AddNodeOptions) => void) => void;
    setAddGroup: (impl: (options?: AddGroupOptions) => void) => void;
}

export const WorkflowSchemaContext = createContext<WorkflowSchemaContextValue | undefined>(undefined);

interface WorkflowSchemaProviderProps {
    children: ReactNode;
    initialSchema?: WorkflowSchema | null;
    initialReadonly?: boolean;
    onNodeActions?: NodeActionsCallback;
    onSelectNode?: NodeSelectCallback;
    onManualTrigger?: ManualTriggerCallback;
}

/**
 * WorkflowSchemaProvider - Context provider for workflow schema state
 * 
 * Manages the workflow schema and readonly state, providing getter methods
 * for accessing node configurations throughout the workflow builder.
 * 
 * @example
 * ```tsx
 * <WorkflowSchemaProvider initialSchema={schema} initialReadonly={false}>
 *   <WorkflowBuilder />
 * </WorkflowSchemaProvider>
 * ```
 */
export function WorkflowSchemaProvider({
    children,
    initialSchema = null,
    initialReadonly = false,
    onNodeActions,
    onSelectNode,
    onManualTrigger,
}: WorkflowSchemaProviderProps) {
    const [schema, setSchema] = useState<WorkflowSchema | null>(initialSchema);
    const [readonly, setReadonly] = useState<boolean>(initialReadonly);
    const [onNodeClick, setOnNodeClickState] = useState<NodeClickCallback | undefined>(undefined);

    // Palette state management
    const [isPaletteOpen, setIsPaletteOpen] = useState<boolean>(false);
    const [paletteFilter, setPaletteFilter] = useState<PaletteFilter | null>(null);
    const [paletteCallback, setPaletteCallback] = useState<((nodeType: NodeType) => void) | null>(null);

    // Conditional panel state management
    const [isConditionalPanelOpen, setIsConditionalPanelOpen] = useState<boolean>(false);
    const [selectedConditionalNodeId, setSelectedConditionalNodeId] = useState<string | null>(null);

    // Zoom state management
    const [pendingZoomNodeId, setPendingZoomNodeId] = useState<string | null>(null);

    // Layout direction state management (default: vertical)
    const [layoutDirection, setLayoutDirection] = useState<LayoutDirection>('down');

    // Node creation methods (will be injected by ReactFlow wrapper)
    const [addNodeImpl, setAddNodeImpl] = useState<((nodeType: NodeType, options?: AddNodeOptions) => void) | null>(null);
    const [addGroupImpl, setAddGroupImpl] = useState<((options?: AddGroupOptions) => void) | null>(null);

    // Wrapper to properly set the callback function
    const setOnNodeClick = useCallback((callback: NodeClickCallback | undefined) => {
        setOnNodeClickState(() => callback);
    }, []);

    // Palette control methods
    const openPalette = useCallback((callback: (nodeType: NodeType) => void, filter?: PaletteFilter) => {
        setPaletteCallback(() => callback);
        setPaletteFilter(filter || null);
        setIsPaletteOpen(true);
    }, []);

    const closePalette = useCallback(() => {
        setIsPaletteOpen(false);
        setPaletteFilter(null);
        setPaletteCallback(null);
    }, []);

    const togglePalette = useCallback(() => {
        if (isPaletteOpen) {
            closePalette();
        } else {
            // When toggling open without specific filter/callback, use defaults
            setPaletteFilter(null);
            setPaletteCallback(null);
            setIsPaletteOpen(true);
        }
    }, [isPaletteOpen, closePalette]);

    // Conditional panel control methods
    const openConditionalPanel = useCallback((nodeId: string) => {
        setSelectedConditionalNodeId(nodeId);
        setIsConditionalPanelOpen(true);
    }, []);

    const closeConditionalPanel = useCallback(() => {
        setIsConditionalPanelOpen(false);
        // Delay clearing selectedConditionalNodeId to allow animation to complete
        setTimeout(() => setSelectedConditionalNodeId(null), 300);
    }, []);

    // Memoized getter functions to prevent unnecessary re-renders
    const getNodeSchema = useCallback(
        (nodeType: string): NodeSchema | undefined => {
            if (!schema) return undefined;
            return schema.nodeSchemas[nodeType];
        },
        [schema]
    );

    const getHandlesForNode = useCallback(
        (nodeType: string): HandleSchema[] => {
            if (!schema) return [];
            const nodeSchema = schema.nodeSchemas[nodeType];
            const constraints = nodeSchema?.constraints;

            // Determine handle positions based on layout direction
            const targetPosition = layoutDirection === 'down' ? 'top' : 'left';
            const sourcePosition = layoutDirection === 'down' ? 'bottom' : 'right';

            // Auto-generate handles with deterministic IDs
            const handles: HandleSchema[] = [];

            // Always generate target handle (position depends on layout direction)
            handles.push({
                id: `${nodeType}-target`,
                type: 'target',
                position: targetPosition,
                connection: {
                    allowedNodeTypes: constraints?.allowedTargetTypes,
                    blockedNodeTypes: constraints?.blockedTargetTypes,
                },
            });

            // Only generate source handle if canAdd is not explicitly false
            const canAdd = constraints?.canAdd;
            if (canAdd !== false) {
                handles.push({
                    id: `${nodeType}-source`,
                    type: 'source',
                    position: sourcePosition,
                    connection: {
                        allowedNodeTypes: constraints?.allowedSourceTypes,
                        blockedNodeTypes: constraints?.blockedSourceTypes,
                    },
                });
            }

            return handles;
        },
        [schema, layoutDirection]
    );

    const getHandlesForNodeInstance = useCallback(
        (node: Node): HandleSchema[] => {
            if (!schema) return [];
            const nodeType = String(node.data.nodeType);
            const nodeSchema = schema.nodeSchemas[nodeType];
            const constraints = nodeSchema?.constraints;
            const hasConditionals = !!node.data.conditionals;

            // Determine handle positions based on layout direction
            const targetPosition = layoutDirection === 'down' ? 'top' : 'left';
            const sourcePosition = layoutDirection === 'down' ? 'bottom' : 'right';

            // Auto-generate handles with deterministic IDs
            const handles: HandleSchema[] = [];

            // Always generate target handle
            handles.push({
                id: `${nodeType}-target`,
                type: 'target',
                position: targetPosition,
                connection: {
                    allowedNodeTypes: constraints?.allowedTargetTypes,
                    blockedNodeTypes: constraints?.blockedTargetTypes,
                },
            });

            // Generate source handles
            const canAdd = constraints?.canAdd;
            if (canAdd !== false) {
                if (hasConditionals) {
                    // Generate True and False handles for conditional branching
                    // Position them side-by-side so they're both visible
                    handles.push({
                        id: `${nodeType}-source-true`,
                        type: 'source',
                        position: sourcePosition,
                        label: 'True',
                        connection: {
                            allowedNodeTypes: constraints?.allowedSourceTypes,
                            blockedNodeTypes: constraints?.blockedSourceTypes,
                        },
                        style: {
                            // Position offset - left side for vertical, top for horizontal
                            offset: layoutDirection === 'down' ? { x: -40, y: 0 } : { x: 0, y: -30 },
                        },
                    });
                    handles.push({
                        id: `${nodeType}-source-false`,
                        type: 'source',
                        position: sourcePosition,
                        label: 'False',
                        connection: {
                            allowedNodeTypes: constraints?.allowedSourceTypes,
                            blockedNodeTypes: constraints?.blockedSourceTypes,
                        },
                        style: {
                            // Position offset - right side for vertical, bottom for horizontal
                            offset: layoutDirection === 'down' ? { x: 40, y: 0 } : { x: 0, y: 30 },
                        },
                    });
                } else {
                    // Generate standard single source handle
                    handles.push({
                        id: `${nodeType}-source`,
                        type: 'source',
                        position: sourcePosition,
                        connection: {
                            allowedNodeTypes: constraints?.allowedSourceTypes,
                            blockedNodeTypes: constraints?.blockedSourceTypes,
                        },
                    });
                }
            }

            return handles;
        },
        [schema, layoutDirection]
    );

    const getConstraints = useCallback(
        (nodeType: string): NodeSchema['constraints'] | undefined => {
            if (!schema) return undefined;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.constraints;
        },
        [schema]
    );

    const getDataSchema = useCallback(
        (nodeType: string): NodeDataSchema | undefined => {
            if (!schema) return undefined;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.dataSchema;
        },
        [schema]
    );

    const getDefaultData = useCallback(
        (nodeType: string): Record<string, unknown> | undefined => {
            if (!schema) return undefined;
            const nodeSchema = schema.nodeSchemas[nodeType];
            const defaultData = nodeSchema?.defaultData || {};

            // Include metadata from schema if defined
            if (nodeSchema?.metadata) {
                return {
                    ...defaultData,
                    metadata: nodeSchema.metadata,
                };
            }

            return defaultData;
        },
        [schema]
    );

    const getDisplayInfo = useCallback(
        (nodeType: string): NodeSchema['display'] | undefined => {
            if (!schema) return undefined;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.display;
        },
        [schema]
    );

    const getConfigDataSchema = useCallback(
        (nodeType: string): NodeDataSchema | undefined => {
            if (!schema) return undefined;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.config?.dataSchema;
        },
        [schema]
    );

    const isGroup = useCallback(
        (nodeType: string): boolean => {
            if (!schema) return false;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.constraints?.isGroup || false;
        },
        [schema]
    );

    const getAllowedChildrenTypes = useCallback(
        (nodeType: string): string[] => {
            if (!schema) return [];
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.constraints?.allowedChildrenTypes || [];
        },
        [schema]
    );

    const getBlockedChildrenTypes = useCallback(
        (nodeType: string): string[] => {
            if (!schema) return [];
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.constraints?.blockedChildrenTypes || [];
        },
        [schema]
    );

    const getEmptyStateMessage = useCallback(
        (nodeType: string): string | undefined => {
            if (!schema) return undefined;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.display.emptyStateMessage;
        },
        [schema]
    );

    const isLabelEditable = useCallback(
        (nodeType: string): boolean => {
            if (!schema) return false;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.header?.labelEditable || false;
        },
        [schema]
    );

    // Wrap node creation methods with fallback
    const addNode = useCallback((nodeType: NodeType, options?: AddNodeOptions) => {
        if (addNodeImpl) {
            addNodeImpl(nodeType, options);
        } else {
            console.error('[WorkflowSchemaProvider] addNode called before implementation was injected');
        }
    }, [addNodeImpl]);

    const addGroup = useCallback((options?: AddGroupOptions) => {
        if (addGroupImpl) {
            addGroupImpl(options);
        } else {
            console.error('[WorkflowSchemaProvider] addGroup called before implementation was injected');
        }
    }, [addGroupImpl]);

    // Setter methods to inject implementations (used by ReactFlow wrapper)
    const setAddNode = useCallback((impl: (nodeType: NodeType, options?: AddNodeOptions) => void) => {
        setAddNodeImpl(() => impl);
    }, []);

    const setAddGroup = useCallback((impl: (options?: AddGroupOptions) => void) => {
        setAddGroupImpl(() => impl);
    }, []);

    // Memoize the context value to prevent unnecessary re-renders
    const value = useMemo(
        () => ({
            schema,
            readonly,
            onNodeActions,
            onSelectNode,
            onNodeClick,
            onManualTrigger,
            setSchema,
            setReadonly,
            setOnNodeClick,
            getNodeSchema,
            getHandlesForNode,
            getHandlesForNodeInstance,
            getConstraints,
            getDataSchema,
            getDefaultData,
            getDisplayInfo,
            getConfigDataSchema,
            isGroup,
            getAllowedChildrenTypes,
            getBlockedChildrenTypes,
            getEmptyStateMessage,
            isLabelEditable,
            // Palette state management
            isPaletteOpen,
            paletteFilter,
            paletteCallback,
            openPalette,
            closePalette,
            togglePalette,
            // Conditional panel state management
            isConditionalPanelOpen,
            selectedConditionalNodeId,
            openConditionalPanel,
            closeConditionalPanel,
            // Zoom state management
            pendingZoomNodeId,
            setPendingZoomNodeId,
            // Layout direction state management
            layoutDirection,
            setLayoutDirection,
            // Node creation methods
            addNode,
            addGroup,
            setAddNode,
            setAddGroup,
        }),
        [
            schema,
            readonly,
            onNodeActions,
            onSelectNode,
            onNodeClick,
            onManualTrigger,
            getNodeSchema,
            getHandlesForNode,
            getHandlesForNodeInstance,
            getConstraints,
            getDataSchema,
            getDefaultData,
            getDisplayInfo,
            getConfigDataSchema,
            isGroup,
            getAllowedChildrenTypes,
            getBlockedChildrenTypes,
            getEmptyStateMessage,
            isLabelEditable,
            isPaletteOpen,
            paletteFilter,
            paletteCallback,
            openPalette,
            closePalette,
            togglePalette,
            isConditionalPanelOpen,
            selectedConditionalNodeId,
            openConditionalPanel,
            closeConditionalPanel,
            pendingZoomNodeId,
            setPendingZoomNodeId,
            layoutDirection,
            setLayoutDirection,
            addNode,
            addGroup,
            setAddNode,
            setAddGroup,
        ]
    );

    return (
        <WorkflowSchemaContext.Provider value={value}>
            {children}
        </WorkflowSchemaContext.Provider>
    );
}

