'use client';
import { createContext, useState, useMemo, useCallback, type ReactNode } from 'react';
import type { Node } from '@xyflow/react';
import {
    WorkflowSchema,
    NodeSchema,
    HandleSchema,
    NodeDataSchema,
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

    // Wrapper to properly set the callback function
    const setOnNodeClick = useCallback((callback: NodeClickCallback | undefined) => {
        setOnNodeClickState(() => callback);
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
            return nodeSchema?.handles || [];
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
        ]
    );

    return (
        <WorkflowSchemaContext.Provider value={value}>
            {children}
        </WorkflowSchemaContext.Provider>
    );
}

