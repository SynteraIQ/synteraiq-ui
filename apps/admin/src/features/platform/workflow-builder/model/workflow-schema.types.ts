
// ============================================================================
// WORKFLOW-LEVEL SCHEMA
// ============================================================================

/**
 * Node type identifier - string value representing the node type
 */
export type NodeType = string;

/**
 * Category metadata for the step palette
 * Provides information about categories displayed in the palette
 */
export interface CategoryMetadata {
  /** Category display name */
  label: string;
  /** Category description */
  description: string;
  /** Icon name from lucide-react */
  icon?: string;
  /** Display order (lower numbers appear first) */
  order?: number;
}

/**
 * Global workflow constraints and rules
 * These apply to the entire workflow canvas
 */
export interface WorkflowSchema {

  /** Category metadata for the step palette */
  categoryMetadata?: Record<string, CategoryMetadata>;

  /** Global interaction constraints */
  constraints: {
    /** Can nodes be dragged globally */
    draggable?: boolean;

    /** Can nodes be connected globally */
    connectable?: boolean;

    /** Can nodes be selected globally */
    selectable?: boolean;

    /** Can nodes be deleted globally */
    deletable?: "true" | "false" | "if-disconnected";

    /** Can nodes be focused globally */
    focusable?: boolean;

    // /** Can nodes be resized globally */
    // canResize?: boolean;
    /** Can new nodes be added */
    canAdd?: boolean;
    /** Can nodes be duplicated */
    canDuplicate?: boolean;
    // /** Can nodes be deleted */
    // canDelete?: boolean;
    // /** Can nodes be copied/pasted */
    // canCopy?: boolean;
    // /** Can nodes be grouped */
    // canGroup?: boolean;
    // /** Allow circular connections in workflow */
    // allowCycles?: boolean;
    // /** Allow disconnected nodes */
    // allowOrphans?: boolean;

  };

  /** Workflow-level validation rules */
  validation?: {
    /** Maximum number of nodes allowed - total (optional) */
    maxNodes?: number;
    /** Minimum number of nodes required (optional) */
    minNodes?: number;
    /** Valid entry point node types */
    entryPoints?: string[];
    /** Valid exit point node types (optional) */
    exitPoints?: string[];
    /** Required node types that must exist (optional) */
    requiredNodeTypes?: string[];
  };

  /** Layout configuration for node positioning */
  layout?: {
    /** Default vertical spacing between nodes */
    defaultVerticalOffset?: number;
    /** Default node dimensions */
    defaultNodeSize?: {
      width: number;
      height: number;
    };
    /** Default group node dimensions */
    defaultGroupSize?: {
      width: number;
      height: number;
    };
    /** Group node layout configuration */
    groupNodeLayout?: {
      /** Horizontal spacing between child nodes inside groups */
      spacingX?: number;
      /** Vertical spacing between levels inside groups */
      spacingY?: number;
      /** Left/right padding inside groups */
      paddingX?: number;
      /** Top/bottom padding inside groups */
      paddingY?: number;
      /** Height of the fixed header in group nodes */
      headerHeight?: number;
    };
  };

  /** Node type schemas - each node type has its own schema */
  nodeSchemas: Record<string, NodeSchema>;

  /** Structural validation rules for the entire workflow (optional) */
  structuralValidation?: {
    /** Require at least one node of specific types */
    requiredNodeTypes?: {
      /** Node type that must exist */
      nodeType: string;
      /** Minimum count required */
      minCount: number;
      /** Error message to show when validation fails */
      errorMessage: string;
    }[];
  };
}

// ============================================================================
// NODE-LEVEL SCHEMA
// ============================================================================

/**
 * Schema definition for a specific node type
 * Each node type (approval, auto-approval, etc.) will have one of these
 */
export interface NodeSchema {
  /** Node type identifier */
  type: string;

  /** Layout configuration for node positioning */
  layout?: {

    width: number;
    height: number;


  };

  /** Display information for catalog */
  display: {
    /** Human-readable label */
    label: string;
    /** Description for tooltips/help */
    description: string;
    /** Category for grouping in Step Palette (e.g., 'Approval Steps', 'Flow Control') */
    category?: string;
    /** Hide this node type from the node catalogue */
    ignoreInCatalogue?: boolean;
    /** Message to show when group node has no children (for group nodes) */
    emptyStateMessage?: string;

  };

  /** Optional configuration for this node type */
  config?: {
    /** Data schema to auto-generate form in the config dialog */
    dataSchema?: NodeDataSchema;
  };

  /** Visual styling configuration */
  style?: {
    /** Background color/gradient (Tailwind classes) */
    background?: string;
    /** Border styling (Tailwind classes) */
    border?: string;
    /** Border radius (Tailwind classes) */
    borderRadius?: string;
    /** Shadow (Tailwind classes) */
    shadow?: string;
    /** Hover effects (Tailwind classes) */
    hover?: string;
  };

  /** Header configuration for the node */
  header?: {
    /** Icon name from lucide-react */
    icon?: string;
    /** Icon background color (Tailwind classes) */
    iconBackground?: string;
    /** Icon color (Tailwind classes) */
    iconColor?: string;
    /** Header text color (Tailwind classes) */
    textColor?: string;
    /** Whether the label can be edited inline */
    labelEditable?: boolean;
  };

  /** Content display configuration */
  content?: {
    /** How to render node content */
    type: 'dynamic' | 'custom';
    /** Field mapping for dynamic content */
    fields?: ContentFieldMapping[];
  };

  /** Node-specific interaction constraints */
  constraints?: {
    /** Can this node type be dragged */
    draggable?: boolean;
    /** Can this node type be connected */
    connectable?: boolean;
    /** Can this node type be selected */
    selectable?: boolean;
    /** Can this node type be deleted */
    deletable?: "true" | "false" | "if-disconnected";
    /** Can this node type be focused */
    focusable?: boolean;
    /** Can this node type be resized */
    resizable?: boolean;
    /** Can more nodes of this type be added */
    canAdd?: boolean;
    /** Can this node type be duplicated */
    canDuplicate?: boolean;
    // /** Can this node type be deleted */
    // canDelete?: boolean;
    // /** Can this node be copied */
    // canCopy?: boolean;

    /** Is this a group node that can contain children */
    isGroup?: boolean;
    /** Can this node be hidden */
    // isHidden?: boolean;
    // /** Is this node currently disabled */
    // isDisabled?: boolean;
    /** Allowed child node types (if specified, only these types can be added as children) */
    allowedChildrenTypes?: string[];
    /** Blocked child node types (cannot be added as children) */
    blockedChildrenTypes?: string[];

    /** Node types that can connect TO this node's source handle */
    allowedSourceTypes?: string[];
    /** Node types that are blocked from connecting TO this node's source handle */
    blockedSourceTypes?: string[];
    /** Node types that can connect FROM this node's target handle */
    allowedTargetTypes?: string[];
    /** Node types that are blocked from connecting FROM this node's target handle */
    blockedTargetTypes?: string[];
  };

  /** Data schema for this node type */
  dataSchema?: NodeDataSchema;

  /** Default data when creating a new node of this type */
  defaultData?: Record<string, unknown>;

  /** Optional metadata for this node type */
  metadata?: {
    agent_id?: string;
    [key: string]: unknown;
  };

  /** Conditional branching configuration (optional) */
  conditionals?: ConditionalsConfig;

  /** Execution status customization for this node type */
  executionStatusMapping?: {
    /** Map workflow statuses to custom labels/colors/icons */
    [key: string]: {
      /** Custom display label (e.g., "Approved" instead of "Completed") */
      label?: string;
      /** Custom badge variant/color */
      variant?: 'completed' | 'failed' | 'in_progress' | 'on_hold' | 'pending' | 'default';
      /** Custom icon from lucide-react */
      icon?: string;
      /** Custom tooltip message */
      tooltip?: string;
    };
  };

}


// ============================================================================
// HANDLE/CONNECTION SCHEMA
// ============================================================================

/**
 * Schema for a connection handle (source or target)
 * Generated automatically by the system based on node constraints
 */
export interface HandleSchema {
  /** Unique identifier for this handle */
  id: string;

  /** Handle type - source (outgoing) or target (incoming) */
  type: HandleType; // "source" | "target"

  /** Position on the node */
  position: NodePosition;

  /** Connection constraints (optional - defaults to allowing all connections) */
  connection?: {
    /** Node types that can connect to/from this handle */
    allowedNodeTypes?: string[];
    blockedNodeTypes?: string[];

    /** Is this handle currently connectable */
    connectable?: boolean;
  };

  /** Visual styling for connections (optional - uses defaults if not specified) */
  style?: {
    /** Handle color (optional) */
    color?: string;
    /** Connection line width (optional) */
    strokeWidth?: number;
    /** Connection line color (optional) */
    strokeColor?: string;
    /** Animated connection line (optional) */
    animated?: boolean;
    /** Position offset for multiple handles (optional) */
    offset?: { x: number; y: number };
  };

  /** Label for the handle (optional - visual enhancement) */
  label?: string;
}

// ============================================================================
// DATA SCHEMA
// ============================================================================

/**
 * Schema defining the structure of node.data
 * Each node type defines what fields it needs
 */
export interface NodeDataSchema {
  /** Field definitions */
  fields: Record<string, DataFieldSchema>;
}

/**
 * Schema for a single data field
 */
export interface DataFieldSchema {
  /** Field data type */
  type: DataFieldType;

  /** Is this field required */
  required: boolean;

  /** Default value (optional - uses type default if not specified) */
  default?: unknown;

  /** Human-readable label */
  label: string;

  /** Description/help text (optional) */
  description?: string;

  /** Options for select/multiselect fields (optional) */
  options?: Array<{ value: unknown; label: string }>;

  /** Validation rules (optional - for advanced validation) */
  validation?: {
    /** Minimum value - for numbers (optional) */
    min?: number;
    /** Maximum value - for numbers (optional) */
    max?: number;
    /** Minimum length - for strings/arrays (optional) */
    minLength?: number;
    /** Maximum length - for strings/arrays (optional) */
    maxLength?: number;
    /** Regular expression pattern - for strings (optional) */
    pattern?: string;
    /** Custom validation function (optional) */
    customValidations?: Record<string, boolean>;
    /** Allowed values - enum (optional) */
    enum?: unknown[];
    /** Conditional requirement - field is only validated when condition is met (optional) */
    requiredWhen?: {
      /** The field name to check */
      field: string;
      /** The value that must match */
      value: unknown;
    };
  };

  /** For object/array types, nested schema (optional - only for nested structures) */
  schema?: NodeDataSchema;

  /** UI hints for rendering (optional - uses auto-generated UI if not specified) */
  ui?: {
    /** Input component type (optional) */
    widget?: 'text' | 'number' | 'select' | 'multiselect' | 'textarea' | 'checkbox' | 'date' | 'custom';
    /** Placeholder text (optional) */
    placeholder?: string;
    /** Options for select/multiselect (optional) */
    options?: Array<{ value: unknown; label: string }>;
    /** Is this field visible (optional) */
    hidden?: boolean;
    /** Is this field disabled (optional) */
    disabled?: boolean;
    /** Conditional visibility - show only when another field has a specific value (optional) */
    visibleWhen?: {
      /** Field name to check */
      field: string;
      /** Value that makes this field visible */
      value: unknown;
    };
  };

  /** Fetch configuration for fields that load data from an API (optional - for 'user' type) */
  fetch?: {
    /** Data source to fetch from (e.g., 'users') */
    source: 'users' | string;
    /** Field to display in the dropdown (e.g., 'full_name') */
    displayField: string;
    /** Field to use as the select value for matching (e.g., 'id') */
    valueField: string;
    /** Fields to store in form data (e.g., ['id', 'email', 'full_name']). If not specified, stores entire object. */
    storeFields?: string[];
  };
}

/**
 * Data field types supported in node data schemas
 */
export type DataFieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'date'
  | 'time'
  | 'array'
  | 'object'
  | 'user'
  | 'email'
  | 'url'
  | 'json'
  | 'select'
  | 'radio'
  | 'multiselect';

// ============================================================================
// CONDITIONAL BRANCHING
// ============================================================================

/**
 * Schema definition for a conditional field
 * Defines what fields are available for conditional rules
 */
export interface ConditionalFieldSchema {
  /** Field key (e.g., 'budget_value') */
  key: string;

  /** Human-readable label */
  label: string;

  /** Field data type */
  type: DataFieldType;

  /** Minimum value (optional - for number types) */
  min?: number;

  /** Maximum value (optional - for number types) */
  max?: number;

  /** Custom conditions (optional - uses defaults if not provided) */
  conditions?: string[];
}

/**
 * Configuration for conditional branching on a node type
 * Defined in the node schema to enable conditional logic
 */
export interface ConditionalsConfig {
  /** Allow multiple AND conditions within a group */
  allowMultipleAnds: boolean;

  /** Allow multiple OR groups */
  allowMultipleOrs: boolean;

  /** Allow users to add custom dynamic conditions beyond predefined fields */
  allowDynamicConditions: boolean;

  /** Available fields for conditional rules (optional - omit to allow only dynamic conditions) */
  fields?: ConditionalFieldSchema[];
}

/**
 * Default condition operators for conditional logic
 */
export type ConditionOperator =
  | 'equals'
  | 'not_equals'
  | 'greater_than'
  | 'less_than'
  | 'greater_than_or_equal'
  | 'less_than_or_equal'
  | 'contains'
  | 'not_contains'
  | 'is_empty'
  | 'is_not_empty';

/**
 * Instance-level condition data stored in node.data
 * Represents the actual configured conditional rules for a node instance
 */
export interface ConditionalInstance {
  /** OR groups - at least one group must evaluate to true */
  groups: ConditionalGroup[];
}

/**
 * A group of conditions combined with AND logic
 * All conditions in the group must evaluate to true
 */
export interface ConditionalGroup {
  /** AND conditions within this group */
  conditions: Condition[];
}

/**
 * A single condition rule
 */
export interface Condition {
  /** Field key from ConditionalFieldSchema */
  field: string;

  /** Comparison operator */
  operator: ConditionOperator | string;

  /** Value to compare against */
  value: any;
}



export const NodePosition = {
  Top: 'top',
  Bottom: 'bottom',
  Left: 'left',
  Right: 'right',
} as const;

export type NodePosition = typeof NodePosition[keyof typeof NodePosition];

export const HandleType = {
  Source: 'source',
  Target: 'target',
} as const;

export type HandleType = typeof HandleType[keyof typeof HandleType];

// ============================================================================
// CONTENT FIELD MAPPING
// ============================================================================

/**
 * Content field mapping for dynamic rendering
 */
export interface ContentFieldMapping {
  /** Type of content to render */
  type: 'paragraph' | 'keyValue' | 'badge' | 'icon';

  /** Source field from node.data - supports nested paths like 'selectedUser.full_name' */
  sourceField: string;

  /** Label for keyValue type */
  label?: string;

  /** Styling classes */
  className?: string;

  /** Show only if field has value - if false, never show empty fields */
  showIfEmpty?: boolean;

  /** Placeholder text to show when value is empty/null/undefined */
  placeholder?: string;

  /** Property path within the sourceField value (for nested objects) */
  valuePath?: string;

  /** Custom formatter function to transform the value before display */
  valueFormatter?: (value: any, nodeData?: any) => string | null;
}

// ============================================================================
// EXECUTION DATA
// ============================================================================

/**
 * Execution status data for nodes during workflow execution/playback
 * This is added to node.data when visualizing execution state
 */
export interface NodeExecutionData {
  /** Current execution status from Temporal */
  executionStatus?: import('@/src/features/platform/workflow/model/types').WorkflowStatus;

  /** Custom display label (e.g., "Approved", "Pending Approval") */
  executionLabel?: string;

  /** Badge variant for status display */
  executionVariant?: string;

  /** Rich content for display */
  executionContent?: {
    primary?: string;
    secondary?: string;
    details?: Record<string, any>;
  };

  /** Tooltip configuration with variant and message */
  executionTooltip?: {
    variant?: 'success' | 'error' | 'warning' | 'info' | 'neutral';
    message: string;
  };

  /** Error information if execution failed */
  executionError?: {
    message: string;
  };

  /** Full proposal/approval context data */
  executionData?: any;

  /** Whether this status is aggregated from children (true for group nodes) */
  isAggregated?: boolean;

  /** Array of child node IDs that have errors (for group nodes) */
  childErrors?: string[];
}

/**
 * Execution status data for edges during workflow execution/playback
 * This is added to edge.data when visualizing execution flow
 */
export interface EdgeExecutionData {
  /** Execution status based on connected nodes */
  executionStatus?: import('@/src/features/platform/workflow/model/types').WorkflowStatus;
}
