'use client';
import { createContext, useState, useMemo, useCallback, type ReactNode } from 'react';
import type { Node } from '@xyflow/react';
import {
    WorkflowSchema,
    NodeSchema,
    HandleSchema,
    NodeDataSchema,
    NodeType,
} from '../model/workflow-schema.types';

/** Node action definition */
export interface NodeAction {
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    variant?: 'default' | 'destructive';
}

/** Callback to generate actions for a node with optional execution data */
export type NodeActionsCallback = (node: Node, executionData?: any) => NodeAction[];

/** Callback when a node is selected */
export type NodeSelectCallback = (node: Node, executionData?: any) => void;

/** Callback when a node is clicked */
export type NodeClickCallback = (node: Node) => void;

/** Palette filter configuration */
export interface PaletteFilter {
    allowedNodeTypes?: NodeType[];
    blockedNodeTypes?: NodeType[];
    closeOnSelect?: boolean;
}

export interface WorkflowSchemaContextValue {
    schema: WorkflowSchema | null;
    readonly: boolean;
    onNodeActions?: NodeActionsCallback;
    onSelectNode?: NodeSelectCallback;
    onNodeClick?: NodeClickCallback;
    setSchema: (schema: WorkflowSchema) => void;
    setReadonly: (readonly: boolean) => void;
    setOnNodeClick: (callback: NodeClickCallback | undefined) => void;
    getNodeSchema: (nodeType: string) => NodeSchema | undefined;
    getHandlesForNode: (nodeType: string) => HandleSchema[];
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
    // Zoom state management
    pendingZoomNodeId: string | null;
    setPendingZoomNodeId: (nodeId: string | null) => void;
}

export const WorkflowSchemaContext = createContext<WorkflowSchemaContextValue | undefined>(undefined);

interface WorkflowSchemaProviderProps {
    children: ReactNode;
    initialSchema?: WorkflowSchema | null;
    initialReadonly?: boolean;
    onNodeActions?: NodeActionsCallback;
    onSelectNode?: NodeSelectCallback;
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
}: WorkflowSchemaProviderProps) {
    const [schema, setSchema] = useState<WorkflowSchema | null>(initialSchema);
    const [readonly, setReadonly] = useState<boolean>(initialReadonly);
    const [onNodeClick, setOnNodeClickState] = useState<NodeClickCallback | undefined>(undefined);

    // Palette state management
    const [isPaletteOpen, setIsPaletteOpen] = useState<boolean>(false);
    const [paletteFilter, setPaletteFilter] = useState<PaletteFilter | null>(null);
    const [paletteCallback, setPaletteCallback] = useState<((nodeType: NodeType) => void) | null>(null);

    // Zoom state management
    const [pendingZoomNodeId, setPendingZoomNodeId] = useState<string | null>(null);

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

            // Auto-generate handles with deterministic IDs
            const handles: HandleSchema[] = [];

            // Always generate target handle (top position)
            handles.push({
                id: `${nodeType}-target`,
                type: 'target',
                position: 'top',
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
                    position: 'bottom',
                    connection: {
                        allowedNodeTypes: constraints?.allowedSourceTypes,
                        blockedNodeTypes: constraints?.blockedSourceTypes,
                    },
                });
            }

            return handles;
        },
        [schema]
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

    // Memoize the context value to prevent unnecessary re-renders
    const value = useMemo(
        () => ({
            schema,
            readonly,
            onNodeActions,
            onSelectNode,
            onNodeClick,
            setSchema,
            setReadonly,
            setOnNodeClick,
            getNodeSchema,
            getHandlesForNode,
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
            // Zoom state management
            pendingZoomNodeId,
            setPendingZoomNodeId,
        }),
        [
            schema,
            readonly,
            onNodeActions,
            onSelectNode,
            onNodeClick,
            getNodeSchema,
            getHandlesForNode,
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
            pendingZoomNodeId,
            setPendingZoomNodeId,
        ]
    );

    return (
        <WorkflowSchemaContext.Provider value={value}>
            {children}
        </WorkflowSchemaContext.Provider>
    );
}

