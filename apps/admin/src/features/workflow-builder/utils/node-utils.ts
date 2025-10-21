import { Node } from '@xyflow/react';
import { WorkflowSchema, NodeType, NodeSchema, ContentFieldMapping } from '../model/workflow-schema.types';

/**
 * Get Tailwind dimension classes for a node based on React Flow node data and schema
 * 
 * Priority order:
 * 1. Node.measured (actual rendered dimensions from React Flow)
 * 2. Node.style (explicitly set dimensions)
 * 3. Node schema layout (node-specific dimensions)
 * 4. Global defaults from schema.layout
 * 
 * Note: Resizable nodes return empty string to allow dynamic sizing
 * 
 * @param node - The React Flow node instance (optional, for measured/style dimensions)
 * @param schema - The workflow schema containing layout configuration
 * @param nodeType - The type of node to get dimensions for
 * @returns Tailwind classes string for width and height (e.g., "w-[200px] h-[100px]"), or empty for resizable nodes
 * 
 * @example
 * ```tsx
 * const classes = getDimensionClasses(node, schema, 'approval');
 * // Returns: "w-[300px] h-[400px]"
 * 
 * const classes = getDimensionClasses(node, schema, 'resizableExample');
 * // Returns: "" (empty - allows resizing)
 * ```
 */
export function getDimensionClasses(
    node: Node | undefined,
    schema: WorkflowSchema | null,
    nodeType: NodeType
): string {
    // Check if this is a group node or resizable node
    const nodeSchema = schema?.nodeSchemas[nodeType];
    const isGroupNode = nodeSchema?.constraints?.canHaveChildren ?? false;
    const isResizable = nodeSchema?.constraints?.resizable ?? false;

    // Group nodes and resizable nodes use inline styles instead of fixed Tailwind classes
    if (isGroupNode || isResizable) {
        return '';
    }

    // Get node-specific dimensions from schema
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

/**
 * Get node style classes from schema with global fallbacks
 * 
 * @param schema - The workflow schema
 * @param nodeType - The type of node
 * @returns Object containing style classes for background, border, borderRadius, shadow, and hover
 * 
 * @example
 * ```tsx
 * const styleClasses = getNodeStyleClasses(schema, 'approval');
 * // Returns: { background: 'bg-blue-50', border: 'border-2', ... }
 * ```
 */
export function getNodeStyleClasses(
    schema: WorkflowSchema | null,
    nodeType: NodeType
): {
    background: string;
    border: string;
    borderRadius: string;
    shadow: string;
    hover: string;
} {
    const nodeSchema = schema?.nodeSchemas[nodeType];
    const defaultStyle = {
        background: 'bg-card',
        border: 'border-2 border-border',
        borderRadius: 'rounded-lg',
        shadow: 'shadow-sm',
        hover: 'hover:shadow-md',
    };

    return {
        background: nodeSchema?.style?.background || defaultStyle.background,
        border: nodeSchema?.style?.border || defaultStyle.border,
        borderRadius: nodeSchema?.style?.borderRadius || defaultStyle.borderRadius,
        shadow: nodeSchema?.style?.shadow || defaultStyle.shadow,
        hover: nodeSchema?.style?.hover || defaultStyle.hover,
    };
}

/**
 * Get header configuration from schema
 * 
 * @param schema - The workflow schema
 * @param nodeType - The type of node
 * @returns Header configuration including deletable state
 * 
 * @example
 * ```tsx
 * const headerConfig = getHeaderConfig(schema, 'approval');
 * // Returns: { icon: 'UserCheck', iconBackground: 'bg-blue-500', deletable: true, ... }
 * ```
 */
export function getHeaderConfig(
    schema: WorkflowSchema | null,
    nodeType: NodeType
): NonNullable<NodeSchema['header']> & { deletable: boolean } {
    const nodeSchema = schema?.nodeSchemas[nodeType];
    const constraints = nodeSchema?.constraints;

    return {
        icon: nodeSchema?.header?.icon,
        iconBackground: nodeSchema?.header?.iconBackground || 'bg-primary',
        iconColor: nodeSchema?.header?.iconColor || 'text-primary-foreground',
        textColor: nodeSchema?.header?.textColor || 'text-foreground',
        deletable: constraints?.deletable ?? true,
    };
}

/**
 * Check if node is draggable based on schema
 * 
 * @param schema - The workflow schema
 * @param nodeType - The type of node
 * @returns True if the node is draggable
 * 
 * @example
 * ```tsx
 * const draggable = isNodeDraggable(schema, 'approval');
 * ```
 */
export function isNodeDraggable(
    schema: WorkflowSchema | null,
    nodeType: NodeType
): boolean {
    const nodeSchema = schema?.nodeSchemas[nodeType];
    const globalDraggable = schema?.constraints?.draggable;
    const nodeDraggable = nodeSchema?.constraints?.draggable;

    // Node-specific overrides global
    if (nodeDraggable !== undefined) return nodeDraggable;
    if (globalDraggable !== undefined) return globalDraggable;
    return true; // default
}

/**
 * Check if node is resizable based on schema
 * 
 * @param schema - The workflow schema
 * @param nodeType - The type of node
 * @returns True if the node is resizable
 * 
 * @example
 * ```tsx
 * const resizable = isNodeResizable(schema, 'approval');
 * ```
 */
export function isNodeResizable(
    schema: WorkflowSchema | null,
    nodeType: NodeType
): boolean {
    const nodeSchema = schema?.nodeSchemas[nodeType];
    return nodeSchema?.constraints?.resizable ?? false;
}

/**
 * Get content field mappings from schema
 * 
 * @param schema - The workflow schema
 * @param nodeType - The type of node
 * @returns Array of content field mappings
 * 
 * @example
 * ```tsx
 * const contentFields = getContentFields(schema, 'esign');
 * // Returns: [{ type: 'paragraph', sourceField: 'description', ... }, ...]
 * ```
 */
export function getContentFields(
    schema: WorkflowSchema | null,
    nodeType: NodeType
): ContentFieldMapping[] {
    const nodeSchema = schema?.nodeSchemas[nodeType];
    return nodeSchema?.content?.fields || [];
}

/**
 * Get nested property value from an object using dot notation path
 * 
 * @param obj - The object to access
 * @param path - Dot notation path (e.g., 'user.profile.name')
 * @returns The value at the path, or undefined if not found
 * 
 * @example
 * ```tsx
 * getNestedValue({ user: { name: 'John' } }, 'user.name') // 'John'
 * getNestedValue({ user: { name: 'John' } }, 'user.age') // undefined
 * ```
 */
export function getNestedValue(obj: any, path: string): any {
    if (!obj || !path) return undefined;

    const keys = path.split('.');
    let current = obj;

    for (const key of keys) {
        if (current === null || current === undefined) {
            return undefined;
        }
        current = current[key];
    }

    return current;
}

