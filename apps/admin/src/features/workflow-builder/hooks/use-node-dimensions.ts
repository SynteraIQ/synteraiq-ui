import { useReactFlow } from '@xyflow/react';
import { NodeType } from '../model/workflow-schema.types';
import { useWorkflowSchemaStore } from '../model/use-workflow-schema-store';
import { getDimensionClasses } from '../utils/node-utils';

/**
 * Custom hook to get Tailwind dimension classes for a node
 * 
 * Gets the actual node from React Flow to use measured/style dimensions,
 * falls back to schema-defined dimensions if not available.
 * 
 * @param nodeType - The type of node to get dimensions for
 * @param nodeId - Optional node ID to get specific node instance from React Flow
 * @returns Tailwind classes string for width and height
 * 
 * @example
 * ```tsx
 * function MyNode({ id }) {
 *   const dimensionClasses = useNodeDimensions('approval', id);
 *   return <div className={cn("bg-card", dimensionClasses)}>...</div>;
 * }
 * ```
 */
export function useNodeDimensions(nodeType: NodeType, nodeId?: string): string {
    const schema = useWorkflowSchemaStore(state => state.schema);
    const { getNode } = useReactFlow();

    // Get the node from React Flow if nodeId is provided
    const node = nodeId ? getNode(nodeId) : undefined;

    return getDimensionClasses(node, schema, nodeType);
}

