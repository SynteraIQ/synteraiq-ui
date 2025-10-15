import { Node } from '@xyflow/react';
import { WorkflowSchema, NodeType } from '../model/workflow-schema.types';

/**
 * Get Tailwind dimension classes for a node based on React Flow node data and schema
 * 
 * Priority order:
 * 1. Node.measured (actual rendered dimensions from React Flow)
 * 2. Node.style (explicitly set dimensions)
 * 3. Node schema layout (node-specific dimensions)
 * 4. Global defaults from schema.layout
 * 
 * @param node - The React Flow node instance (optional, for measured/style dimensions)
 * @param schema - The workflow schema containing layout configuration
 * @param nodeType - The type of node to get dimensions for
 * @returns Tailwind classes string for width and height (e.g., "w-[200px] h-[100px]")
 * 
 * @example
 * ```tsx
 * const classes = getDimensionClasses(node, schema, 'approval');
 * // Returns: "w-[300px] h-[400px]"
 * ```
 */
export function getDimensionClasses(
    node: Node | undefined,
    schema: WorkflowSchema | null,
    nodeType: NodeType
): string {
    // Check if this is a group node
    const isGroupNode = schema?.nodeSchemas[nodeType]?.constraints?.canHaveChildren ?? false;

    // Group nodes use h-full w-full for resizable behavior
    if (isGroupNode) {
        return '';
    }

    // Get node-specific dimensions from schema
    const nodeSchema = schema?.nodeSchemas[nodeType];
    const nodeSpecificLayout = nodeSchema?.layout;
    const globalDefaults = schema?.layout?.defaultNodeSize || { width: 200, height: 100 };

    const schemaDimensions = nodeSpecificLayout
        ? { width: nodeSpecificLayout.width, height: nodeSpecificLayout.height }
        : globalDefaults;

    // Get actual dimensions with priority: measured > style > schema
    const width = node?.measured?.width
        || (typeof node?.style?.width === 'number' ? node.style.width : undefined)
        || schemaDimensions.width;

    const height = node?.measured?.height
        || (typeof node?.style?.height === 'number' ? node.style.height : undefined)
        || schemaDimensions.height;

    // Return Tailwind classes
    return `w-[${width}px] h-[${height}px]`;
}

