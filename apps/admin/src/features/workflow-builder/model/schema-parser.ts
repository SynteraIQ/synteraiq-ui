import { Node } from '@xyflow/react';
import { WorkflowSchema, NodeType, NodeSchema } from './workflow-schema.types';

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
        const draggable = applyConstraint('draggable', nodeSchema, schema)
        const connectable = applyConstraint('connectable', nodeSchema, schema)
        const selectable = applyConstraint('selectable', nodeSchema, schema)
        const deletable = applyConstraint('deletable', nodeSchema, schema)
        const focusable = applyConstraint('focusable', nodeSchema, schema)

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

function applyConstraint(constraintPath: string, nodeSchema: NodeSchema, globalSchema: WorkflowSchema): boolean | undefined {
    // Dynamically access the constraint path giving priority to node-specific constraints
    const constraint =
        nodeSchema.constraints[constraintPath as keyof NodeSchema['constraints']] ?? globalSchema.constraints[constraintPath as keyof WorkflowSchema['constraints']]

    return constraint as boolean | undefined;
}
