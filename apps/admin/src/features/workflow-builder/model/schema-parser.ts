import { Node } from '@xyflow/react';
import { WorkflowSchema, NodeType } from './workflow-schema.types';
import { getConstraintValue } from './workflow-constants';

/**
 * Applies schema constraints to ReactFlow nodes
 * 
 * Takes an array of nodes and a workflow schema, then applies constraint properties
 * to each node. Global schema constraints take priority over node-specific constraints.
 * 
 * @param nodes - Array of ReactFlow nodes to process
 * @param schema - Workflow schema containing global and node-specific constraints
 * @returns Array of nodes with constraints applied
 * 
 * @example
 * ```typescript
 * const parsedNodes = applySchemaConstraints(initialNodes, workflowSchema);
 * ```
 */
export function applySchemaConstraints(
    nodes: Node[],
    schema: WorkflowSchema
): Node[] {
    return nodes.map((node) => {
        // Find the node schema for this node type
        const nodeType = node.type as NodeType;
        const nodeSchema = schema.nodeSchemas[nodeType];

        // If nodeSchema is undefined, skip constraint application and return node as-is
        if (!nodeSchema) {
            console.warn(`No schema found for node type: ${nodeType}`);
            return node;
        }

        // Prepare data with metadata if defined in schema
        const updatedData = {
            ...node.data,
            ...(nodeSchema.metadata && {
                metadata: {
                    ...nodeSchema.metadata,
                    // Preserve any existing metadata from the node
                    ...(node.data?.metadata as Record<string, unknown> | undefined),
                },
            }),
        };

        // Apply constraints with priority: node-specific > global schema > type defaults > global defaults
        // Convert deletable constraint to boolean for ReactFlow (three-state logic is handled in components)
        const deletableValue = getConstraintValue('deletable', nodeSchema, schema);
        const deletableBoolean = typeof deletableValue === 'boolean' 
            ? deletableValue 
            : deletableValue !== "false"; // "true" and "if-disconnected" both allow deletion at ReactFlow level
        
        return {
            ...node,
            data: updatedData,
            draggable: getConstraintValue('draggable', nodeSchema, schema) as boolean,
            connectable: getConstraintValue('connectable', nodeSchema, schema) as boolean,
            selectable: getConstraintValue('selectable', nodeSchema, schema) as boolean,
            deletable: deletableBoolean,
            focusable: getConstraintValue('focusable', nodeSchema, schema) as boolean,
        };
    });
}
