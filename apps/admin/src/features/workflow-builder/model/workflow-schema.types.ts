import { Node, Edge, HandleType, Position } from '@xyflow/react';
import { LucideIcon } from 'lucide-react';

// ============================================================================
// WORKFLOW-LEVEL SCHEMA
// ============================================================================

/**
 * Global workflow constraints and rules
 * These apply to the entire workflow canvas
 */
export interface WorkflowSchema {

  /** Global interaction constraints */
  constraints: {
    /** Can nodes be dragged globally (required) */
    canDrag: boolean;
    /** Can nodes be resized globally (required) */
    canResize: boolean;
    /** Can new nodes be added (required) */
    canAdd: boolean;
    /** Can nodes be deleted (required) */
    canDelete: boolean;
    /** Can nodes be copied/pasted (required) */
    canCopy: boolean;
    /** Can nodes be grouped (required) */
    canGroup: boolean;
    /** Allow circular connections in workflow (required) */
    allowCycles: boolean;
    /** Allow disconnected nodes (required) */
    allowOrphans: boolean;

  };

  /** Workflow-level validation rules */
  validation: {
    /** Maximum number of nodes allowed - total (optional) */
    maxNodes?: number;
    /** Minimum number of nodes required (optional) */
    minNodes?: number;
    /** Valid entry point node types (required) */
    entryPoints: NodeType[];
    /** Valid exit point node types (required) */
    exitPoints: NodeType[];
    /** Required node types that must exist (optional) */
    requiredNodeTypes?: NodeType[];
  };

  /** Node type schemas - each node type has its own schema (required) */
  nodeSchemas: Record<NodeType, NodeSchema>;
}

// ============================================================================
// NODE-LEVEL SCHEMA
// ============================================================================

/**
 * Schema definition for a specific node type
 * Each node type (approval, auto-approval, etc.) will have one of these
 */
export interface NodeSchema {
  /** Node type identifier (required) */
  type: NodeType;

  /** Display information for catalog */
  display: {
    /** Human-readable label (required) */
    label: string;
    /** Description for tooltips/help (required) */
    description: string;
    /** Category for organizing in palette (required) */
    category: NodeCategory;
  };

  /** Node-specific interaction constraints (required) */
  constraints: {
    /** Can this node type be dragged (required) */
    canDrag: boolean;
    /** Can this node type be resized (required) */
    canResize: boolean;
    /** Can more nodes of this type be added (required) */
    canAdd: boolean;
    /** Can this node type be deleted (required) */
    canDelete: boolean;
    /** Can this node be copied (required) */
    canCopy: boolean;
    /** Can this node be selected (required) */
    isSelectable: boolean;
    /** Can this node be grouped with others (required) */
    canGroup: boolean;
    /** Can this node contain child nodes (required) */
    canHaveChildren: boolean;
    /** Can this node be hidden (required) */
    isHidden: boolean;
    /** Is this node currently disabled (required) */
    isDisabled: boolean;
  };

  /** Connection handle schemas (required - can be empty array) */
  handles: HandleSchema[];

  /** Data schema for this node type (required) */
  dataSchema: NodeDataSchema;

  /** Default data when creating a new node of this type (required) */
  defaultData: Record<string, unknown>;

}

// ============================================================================
// HANDLE/CONNECTION SCHEMA
// ============================================================================

/**
 * Schema for a connection handle (source or target)
 */
export interface HandleSchema {
  /** Unique identifier for this handle (required) */
  id: string;

  /** Handle type - source (outgoing) or target (incoming) (required) */
  type: HandleType; // "source" | "target"

  /** Position on the node (required) */
  position: Position; // Top | Bottom | Left | Right

  /** Connection constraints (required) */
  connection: {
    /** Node types that can connect to/from this handle (required) */
    allowedNodeTypes: NodeType[];

    /** Maximum number of connections - undefined means unlimited (optional) */
    maxConnections?: number;

    /** Minimum required connections (optional - defaults to 0) */
    minConnections?: number;

    /** Can connect to nodes outside parent - for child nodes (required) */
    canConnectOutsideParent: boolean;

    /** Can connect to itself - same node (required) */
    canConnectToSelf: boolean;

    /** Can connect to node that's already connected (required) */
    canConnectToAlreadyConnected: boolean;

    /** Is this handle currently connectable (required) */
    isConnectable: boolean;

    /** Can existing connections be changed (required) */
    canReconnect: boolean;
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
  /** Field definitions (required) */
  fields: Record<string, DataFieldSchema>;
}

/**
 * Schema for a single data field
 */
export interface DataFieldSchema {
  /** Field data type (required) */
  type: DataFieldType;

  /** Is this field required (required) */
  required: boolean;

  /** Default value (optional - uses type default if not specified) */
  default?: unknown;

  /** Human-readable label (required) */
  label: string;

  /** Description/help text (optional) */
  description?: string;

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
  };
}

// ============================================================================
// ENUMS & CONSTANTS
// ============================================================================

/**
 * All possible node types in the workflow
 * Extend this as you add more node types
 */
export type NodeType =
  | 'start'
  | 'end'
  | 'approval'
  | 'autoApproval'
  | 'emailNotification'
  | 'sequential'
  | 'parallel'
  | 'conditional'
  | 'script'
  | 'webhook'
  | 'delay'
  | 'transform';

/**
 * Node categories for organization in the palette
 */
export type NodeCategory =
  | 'control' // start, end
  | 'approval' // approval, autoApproval
  | 'notification' // email, slack, etc.
  | 'logic' // conditional, script
  | 'group' // sequential, parallel
  | 'integration' // webhook, api
  | 'utility'; // delay, transform

/**
 * Data field types supported in node data schemas
 */
export type DataFieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'date'
  | 'array'
  | 'object'
  | 'user'
  | 'email'
  | 'url'
  | 'json';
