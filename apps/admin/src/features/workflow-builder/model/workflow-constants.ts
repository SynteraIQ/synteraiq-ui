import { NodeSchema, WorkflowSchema } from './workflow-schema.types';

/**
 * Default values for workflow builder configuration
 * 
 * These constants provide fallback values when constraints, layout, or styles
 * are not explicitly defined in the schema.
 * 
 * Priority hierarchy for constraint resolution:
 * 1. Node-specific constraints (nodeSchema.constraints)
 * 2. Global schema constraints (schema.constraints)
 * 3. Node/Group type defaults (WORKFLOW_DEFAULTS.node/group)
 * 4. Global defaults (WORKFLOW_DEFAULTS.global)
 */
export const WORKFLOW_DEFAULTS = {
    // Global defaults (apply to all nodes unless overridden)
    global: {
        constraints: {
            draggable: false,      // From schema-parser.ts default
            connectable: false,    // From schema-parser.ts default
            selectable: false,     // From schema-parser.ts default
            deletable: "true",     // From schema-parser.ts default
            focusable: false,      // From schema-parser.ts default
            resizable: false,      // From node-utils.ts line 37
            canAdd: true,          // From DynamicNode.tsx line 71
            canDuplicate: true,    // Allow node duplication by default
        },
        layout: {
            defaultVerticalOffset: 100, // From page.tsx line 16
        },
    },

    // Node-specific defaults (non-group nodes)
    node: {
        constraints: {
            isGroup: false,
            selectable: true,
            deletable: "true",     // From node-utils.ts line 131 (header config)
            canDuplicate: true,    // Allow node duplication by default
        },
        layout: {
            width: 300,           // From page.tsx lines 17-19
            height: 100,
        },
        style: {
            background: 'bg-card',
            border: 'border-2 border-border',
            borderRadius: 'rounded-lg',
            shadow: 'shadow-sm',
            hover: 'hover:shadow-md',
        },
    },

    // Group node defaults
    group: {
        constraints: {
            draggable: false,
            selectable: false,
            focusable: false,
            isGroup: true,
            deletable: "true",    // From DynamicGroupNode.tsx line 53
            canDuplicate: true,    // Allow group node duplication by default
            allowedChildrenTypes: [] as string[],
            blockedChildrenTypes: [] as string[],
        },
        layout: {
            width: 500,           // From page.tsx lines 21-23
            height: 364,
            groupNodeLayout: {    // From page.tsx lines 25-31
                spacingX: 50,
                spacingY: 50,
                paddingX: 100,
                paddingY: 100,
                headerHeight: 64,
            },
        },
        style: {
            background: 'bg-card',
            border: 'border-2 border-border',
            borderRadius: 'rounded-lg',
            shadow: 'shadow-sm',
            hover: 'hover:shadow-md',
        },
    },
} as const;

/**
 * Get constraint value with proper fallback priority
 * 
 * Priority: node-specific > global schema > node/group type defaults > global defaults
 * 
 * @param constraintName - The name of the constraint to retrieve
 * @param nodeSchema - The schema for the specific node type
 * @param globalSchema - The global workflow schema
 * @returns The constraint value with proper fallbacks applied
 * 
 * @example
 * ```typescript
 * const isDraggable = getConstraintValue('draggable', nodeSchema, schema);
 * ```
 */
export function getConstraintValue(
    constraintName: keyof typeof WORKFLOW_DEFAULTS.global.constraints,
    nodeSchema: NodeSchema | undefined,
    globalSchema: WorkflowSchema | null
): boolean | "true" | "false" | "if-disconnected" {
    const isGroup = nodeSchema?.constraints?.isGroup ?? false;
    const typeDefaults = isGroup ? WORKFLOW_DEFAULTS.group : WORKFLOW_DEFAULTS.node;

    // Check node-specific constraints first (safe access)
    const nodeConstraintValue = nodeSchema?.constraints?.[constraintName as keyof typeof nodeSchema.constraints];
    if (nodeConstraintValue !== undefined) {
        return nodeConstraintValue as boolean | "true" | "false" | "if-disconnected";
    }

    // Check global schema constraints (only if property exists)
    const globalConstraintValue = globalSchema?.constraints?.[constraintName as keyof typeof globalSchema.constraints];
    if (globalConstraintValue !== undefined) {
        return globalConstraintValue as boolean | "true" | "false" | "if-disconnected";
    }

    // Check type defaults (safe access)
    const typeDefaultValue = typeDefaults.constraints[constraintName as keyof typeof typeDefaults.constraints];
    if (typeDefaultValue !== undefined) {
        return typeDefaultValue as boolean | "true" | "false" | "if-disconnected";
    }


    // Fall back to global defaults
    const constraintValue = WORKFLOW_DEFAULTS.global.constraints[constraintName]
    if (constraintValue === undefined) {
        throw new Error(`Constraint ${constraintName} not found in global defaults`);
    }
    return constraintValue;
}

/**
 * Get deletable constraint value with proper fallback priority
 * 
 * Specialized getter for the deletable constraint which returns string literals
 * instead of boolean to support three-state deletion logic.
 * 
 * @param nodeSchema - The schema for the specific node type
 * @param globalSchema - The global workflow schema
 * @returns The deletable constraint value: "true" | "false" | "if-disconnected"
 * 
 * @example
 * ```typescript
 * const deletableState = getDeletableConstraintValue(nodeSchema, schema);
 * if (deletableState === "if-disconnected") {
 *   // Check for connections before allowing deletion
 * }
 * ```
 */
export function getDeletableConstraintValue(
    nodeSchema: NodeSchema | undefined,
    globalSchema: WorkflowSchema | null
): "true" | "false" | "if-disconnected" {
    const value = getConstraintValue('deletable', nodeSchema, globalSchema);
    // Handle legacy boolean values
    if (typeof value === 'boolean') {
        return value ? "true" : "false";
    }
    return value as "true" | "false" | "if-disconnected";
}

/**
 * Get layout dimensions for a node type
 * 
 * Checks for dimensions in this order:
 * 1. Node-specific layout from schema
 * 2. Global defaultGroupSize/defaultNodeSize from schema
 * 3. Constants defaults for group/node
 * 
 * @param nodeSchema - The schema for the specific node type
 * @param schema - The global workflow schema
 * @returns Object with width and height dimensions
 * 
 * @example
 * ```typescript
 * const dimensions = getLayoutDimensions(nodeSchema, schema);
 * // Returns: { width: 300, height: 100 }
 * ```
 */
export function getLayoutDimensions(
    nodeSchema: NodeSchema | undefined,
    schema: WorkflowSchema | null
): { width: number; height: number } {
    const isGroup = nodeSchema?.constraints?.isGroup ?? false;

    // Check node-specific layout first
    if (nodeSchema?.layout) {
        return { width: nodeSchema.layout.width, height: nodeSchema.layout.height };
    }

    // Fall back to schema defaults
    if (isGroup && schema?.layout?.defaultGroupSize) {
        return schema.layout.defaultGroupSize;
    }
    if (!isGroup && schema?.layout?.defaultNodeSize) {
        return schema.layout.defaultNodeSize;
    }

    // Fall back to constants
    return isGroup
        ? { width: WORKFLOW_DEFAULTS.group.layout.width, height: WORKFLOW_DEFAULTS.group.layout.height }
        : { width: WORKFLOW_DEFAULTS.node.layout.width, height: WORKFLOW_DEFAULTS.node.layout.height };
}

/**
 * Get style defaults for a node type
 * 
 * Returns the appropriate style defaults based on whether the node is a group
 * 
 * @param nodeSchema - The schema for the specific node type
 * @returns Style defaults object with background, border, etc.
 * 
 * @example
 * ```typescript
 * const defaultStyle = getStyleDefaults(nodeSchema);
 * // Returns: { background: 'bg-card', border: '...', ... }
 * ```
 */
export function getStyleDefaults(nodeSchema: NodeSchema | undefined) {
    const isGroup = nodeSchema?.constraints?.isGroup ?? false;
    return isGroup ? WORKFLOW_DEFAULTS.group.style : WORKFLOW_DEFAULTS.node.style;
}

/**
 * Get group node layout configuration
 * 
 * Returns the group-specific layout configuration (spacing, padding, header height)
 * Falls back to constants if not defined in schema
 * 
 * @param schema - The global workflow schema
 * @returns Group layout configuration object
 * 
 * @example
 * ```typescript
 * const groupLayout = getGroupLayoutConfig(schema);
 * // Returns: { spacingX: 50, spacingY: 50, ... }
 * ```
 */
export function getGroupLayoutConfig(schema: WorkflowSchema | null) {
    return (
        schema?.layout?.groupNodeLayout ??
        WORKFLOW_DEFAULTS.group.layout.groupNodeLayout
    );
}

