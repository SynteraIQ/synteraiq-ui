'use client';
import { createContext, useState, useMemo, useCallback, type ReactNode } from 'react';
import {
    WorkflowSchema,
    NodeSchema,
    HandleSchema,
    NodeDataSchema,
    NodeType,
} from '../model/workflow-schema.types';

interface WorkflowSchemaContextValue {
    schema: WorkflowSchema | null;
    readonly: boolean;
    setSchema: (schema: WorkflowSchema) => void;
    setReadonly: (readonly: boolean) => void;
    getNodeSchema: (nodeType: NodeType) => NodeSchema | undefined;
    getHandlesForNode: (nodeType: NodeType) => HandleSchema[];
    getConstraints: (nodeType: NodeType) => NodeSchema['constraints'] | undefined;
    getDataSchema: (nodeType: NodeType) => NodeDataSchema | undefined;
    getDefaultData: (nodeType: NodeType) => Record<string, unknown> | undefined;
    getDisplayInfo: (nodeType: NodeType) => NodeSchema['display'] | undefined;
    getConfigDataSchema: (nodeType: NodeType) => NodeDataSchema | undefined;
    isGroup: (nodeType: NodeType) => boolean;
    getAllowedChildrenTypes: (nodeType: NodeType) => NodeType[];
    getBlockedChildrenTypes: (nodeType: NodeType) => NodeType[];
    getEmptyStateMessage: (nodeType: NodeType) => string | undefined;
    isLabelEditable: (nodeType: NodeType) => boolean;
}

export const WorkflowSchemaContext = createContext<WorkflowSchemaContextValue | undefined>(undefined);

interface WorkflowSchemaProviderProps {
    children: ReactNode;
    initialSchema?: WorkflowSchema;
    initialReadonly?: boolean;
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
}: WorkflowSchemaProviderProps) {
    const [schema, setSchema] = useState<WorkflowSchema | null>(initialSchema);
    const [readonly, setReadonly] = useState<boolean>(initialReadonly);

    // Memoized getter functions to prevent unnecessary re-renders
    const getNodeSchema = useCallback(
        (nodeType: NodeType): NodeSchema | undefined => {
            if (!schema) return undefined;
            return schema.nodeSchemas[nodeType];
        },
        [schema]
    );

    const getHandlesForNode = useCallback(
        (nodeType: NodeType): HandleSchema[] => {
            if (!schema) return [];
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.handles || [];
        },
        [schema]
    );

    const getConstraints = useCallback(
        (nodeType: NodeType): NodeSchema['constraints'] | undefined => {
            if (!schema) return undefined;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.constraints;
        },
        [schema]
    );

    const getDataSchema = useCallback(
        (nodeType: NodeType): NodeDataSchema | undefined => {
            if (!schema) return undefined;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.dataSchema;
        },
        [schema]
    );

    const getDefaultData = useCallback(
        (nodeType: NodeType): Record<string, unknown> | undefined => {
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
        (nodeType: NodeType): NodeSchema['display'] | undefined => {
            if (!schema) return undefined;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.display;
        },
        [schema]
    );

    const getConfigDataSchema = useCallback(
        (nodeType: NodeType): NodeDataSchema | undefined => {
            if (!schema) return undefined;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.config?.dataSchema;
        },
        [schema]
    );

    const isGroup = useCallback(
        (nodeType: NodeType): boolean => {
            if (!schema) return false;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.constraints?.isGroup || false;
        },
        [schema]
    );

    const getAllowedChildrenTypes = useCallback(
        (nodeType: NodeType): NodeType[] => {
            if (!schema) return [];
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.constraints?.allowedChildrenTypes || [];
        },
        [schema]
    );

    const getBlockedChildrenTypes = useCallback(
        (nodeType: NodeType): NodeType[] => {
            if (!schema) return [];
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.constraints?.blockedChildrenTypes || [];
        },
        [schema]
    );

    const getEmptyStateMessage = useCallback(
        (nodeType: NodeType): string | undefined => {
            if (!schema) return undefined;
            const nodeSchema = schema.nodeSchemas[nodeType];
            return nodeSchema?.display.emptyStateMessage;
        },
        [schema]
    );

    const isLabelEditable = useCallback(
        (nodeType: NodeType): boolean => {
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
            setSchema,
            setReadonly,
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

