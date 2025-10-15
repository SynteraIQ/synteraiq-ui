import { Node } from '@xyflow/react';
import { WorkflowSchema, NodeType } from './workflow-schema.types';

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

        // Apply constraints with priority: global > node-specific > defaults
        // Global constraints always override node-specific constraints
        const draggable =
            schema.constraints.draggable ??
            nodeSchema.constraints.draggable


        const connectable =
            schema.constraints.connectable ??
            nodeSchema.constraints.connectable


        const selectable =
            schema.constraints.selectable ??
            nodeSchema.constraints.selectable


        const deletable =
            schema.constraints.deletable ??
            nodeSchema.constraints.deletable


        const focusable =
            schema.constraints.focusable ??
            nodeSchema.constraints.focusable

        // Return new node object with constraints applied (immutable)
        return {
            ...node,
            draggable,
            connectable,
            selectable,
            deletable,
            focusable,
        };
    });
}

