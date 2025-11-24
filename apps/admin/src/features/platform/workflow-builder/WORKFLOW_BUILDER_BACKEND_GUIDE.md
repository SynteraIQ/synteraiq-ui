# WorkflowBuilder Backend Integration Guide

## Overview

The WorkflowBuilder is a schema-driven, visual workflow design system that allows users to create, configure, and execute multi-step approval workflows. It's built on React Flow and uses a declarative schema system to define node types, validation rules, and execution behavior.

**Key Capabilities:**
- Visual workflow design with drag-and-drop interface
- Conditional branching (Zapier-style OR/AND logic)
- Parallel and sequential execution flows
- Group nodes for organizing steps
- Real-time execution visualization
- Schema-driven node definitions (no hardcoding)

**Architecture:** The system separates workflow structure (nodes/edges) from workflow behavior (schema definitions). The backend provides schemas and execution data, while the frontend handles rendering and user interactions.

---

## Core Features

### 1. Conditional Branching

Workflows support Zapier-style conditional logic with OR groups containing AND conditions.

**Structure:**
- Multiple OR groups (at least one group must evaluate to true)
- Each group contains AND conditions (all must be true)
- Conditions compare workflow data fields against values

**Example Use Case:**
```
Group 1 (OR):
  - budget_value > 10000 (AND)
  - urgency = "high" (AND)
  
Group 2 (OR):
  - department = "engineering"
```

If Group 1 OR Group 2 evaluates to true, the workflow proceeds through that branch.

**Data Structure:**
```typescript
{
  conditionals: {
    groups: [
      {
        conditions: [
          { field: "budget_value", operator: "greater_than", value: 10000 },
          { field: "urgency", operator: "equals", value: "high" }
        ]
      },
      {
        conditions: [
          { field: "department", operator: "equals", value: "engineering" }
        ]
      }
    ]
  }
}
```

**Backend Responsibility:**
- Evaluate conditional logic during workflow execution
- Route workflow through appropriate branches based on condition results
- Support operators: `equals`, `not_equals`, `greater_than`, `less_than`, `contains`, `is_empty`, etc.

### 2. Parallel Execution

Multiple nodes can execute simultaneously at the same hierarchical level.

**How It Works:**
- Nodes positioned at the same vertical/horizontal level (based on layout direction) execute in parallel

**Backend Behavior:**
- When encountering parallel branches, spawn concurrent execution threads
- Proceed to next step only when all parallel nodes complete

### 3. Group Nodes

Groups are container nodes that organize child nodes into logical units.

**Characteristics:**
- Visual container for related steps
- Can contain sequential or parallel child nodes

**Example Structure:**
```json
// Group node - just a regular node with type "group"
{
  "id": "group-1",
  "type": "group",
  "position": { "x": 300, "y": 200 },
  "data": { "label": "Finance Approval Group" },
  "style": { "width": 500, "height": 400 }
}

// Child nodes reference the group via parentId
{
  "id": "approval-1",
  "type": "approval",
  "position": { "x": 100, "y": 164 },  // Position relative to group
  "parentId": "group-1",  // This makes it a child of the group
  "data": { "label": "Manager Approval" }
}

{
  "id": "approval-2",
  "type": "approval",
  "position": { "x": 100, "y": 364 },
  "parentId": "group-1",
  "data": { "label": "Director Approval" }
}
```

**Backend Execution:**
- Treat groups as logical execution units
- Aggregate child statuses: group is COMPLETED only when all children complete
- If any child fails, group status should reflect failure

---

## Schema Definition System

The schema system defines workflow behavior declaratively. Schemas are JSON-like structures that configure node types, validation rules, and execution behavior.

### WorkflowSchema (Global Configuration)

The top-level schema defines workflow-wide settings.

**Key Attributes:**

#### `categoryMetadata`
Organizes node types into categories for the step palette.

```typescript
categoryMetadata: {
  'approval': {
    label: 'Approvals',
    description: 'Add approval steps and require sign-offs',
    icon: 'UserCheck',
    order: 1
  }
}
```

#### `constraints`
Global interaction rules applied to all nodes unless overridden.

```typescript
constraints: {
  draggable: false,           // Can users drag nodes?
  connectable: true,          // Can nodes be connected?
  selectable: true,           // Can nodes be selected?
  deletable: "if-disconnected", // When can nodes be deleted?
  canAdd: true,               // Can new nodes be added?
  canDuplicate: true          // Can nodes be duplicated?
}
```

**`deletable` Values:**
- `"true"`: Always deletable
- `"false"`: Never deletable
- `"if-disconnected"`: Only deletable when no outgoing connections

#### `layout`
Defines spacing and sizing for auto-layout.

```typescript
layout: {
  defaultVerticalOffset: 100,  // Spacing between levels
  defaultNodeSize: { width: 300, height: 120 },
  defaultGroupSize: { width: 500, height: 150 },
  groupNodeLayout: {
    spacingX: 50,              // Horizontal spacing in groups
    spacingY: 50,              // Vertical spacing in groups
    paddingX: 100,             // Group container padding
    paddingY: 100,
    headerHeight: 64           // Fixed header height
  }
}
```

#### `nodeSchemas`
Map of node type to NodeSchema definitions (detailed below).

#### `structuralValidation`
Workflow-level validation rules.

```typescript
structuralValidation: {
  requiredNodeTypes: [
    {
      nodeType: 'approval',
      minCount: 1,
      errorMessage: 'CAPEX workflows must have at least one approval step'
    }
  ]
}
```

**Backend Use:** Validate workflow structure before allowing execution.

---

### NodeSchema (Node Type Definitions)

Each node type (approval, email, trigger) has its own schema defining behavior and appearance.

#### `display`
Catalog information for the step palette.

```typescript
display: {
  label: 'Approval',
  description: 'Requires approval to proceed',
  category: 'approval',
  ignoreInCatalogue: false,      // Hide from palette?
  emptyStateMessage: 'Add steps'  // For group nodes
}
```

#### `style`
Visual styling (Tailwind classes).

```typescript
style: {
  background: 'bg-gradient-to-br from-amber-50 to-orange-50',
  borderRadius: 'rounded-lg',
  shadow: 'shadow-md',
  hover: 'hover:shadow-lg'
}
```

#### `header`
Node header configuration. It's how the header it's displayed in the workflow card

```typescript
header: {
  icon: 'CheckCircle',           // Lucide icon name
  iconBackground: 'bg-amber-500',
  iconColor: 'text-white',
  textColor: 'text-amber-900',
  labelEditable: true            // Can users edit the label?
}
```

#### `content`
Defines how node content is displayed. Which can be dynamic

```typescript
content: {
  type: 'dynamic',
  fields: [
    {
      type: 'keyValue',           // Display type
      sourceField: 'approvalType', // Data field
      label: 'Strategy',
      placeholder: 'Select strategy',
      showIfEmpty: true,
      valueFormatter: (value, nodeData) => {
        // Transform value for display
        return value === 'any' ? 'Any One' : value;
      }
    }
  ]
}
```

**Field Types:**
- `keyValue`: Label-value pair
- `badge`: Colored badge
- `paragraph`: Text block
- `icon`: Icon display

#### `constraints`
Node-specific interaction rules (overrides global constraints).

```typescript
constraints: {
  deletable: "true",
  canAdd: true,
  canDuplicate: false,
  isGroup: true,                    // Is this a group node?
  allowedChildrenTypes: ['approval'], // Allowed children
  blockedChildrenTypes: ['group'],    // Blocked children
  allowedSourceTypes: ['approval'],   // Can connect TO these
  blockedTargetTypes: ['trigger']     // Cannot connect FROM these
}
```

#### `config.dataSchema`
Defines the configuration form for the node (see DataFieldSchema below).

#### `defaultData`
Default values when creating a new node.

```typescript
defaultData: {
  nodeType: 'approval',
  label: 'Approval',
  approvalType: 'any',
  approverRoles: []
}
```

#### `conditionals`
Enables conditional branching for this node type.

```typescript
conditionals: {
  allowMultipleAnds: true,
  allowMultipleOrs: true,
  allowDynamicConditions: true,
  fields: [
    {
      key: 'budget_value',
      label: 'Budget Value',
      type: 'number',
      min: 0,
      conditions: ['greater_than', 'less_than', 'equals']
    }
  ]
}
```

**Backend Use:** These fields define what conditions can be set on this node type. Backend evaluates these conditions during execution.

#### `executionStatusMapping`
Customizes how execution statuses are displayed for this node type.

```typescript
executionStatusMapping: {
  'COMPLETED': {
    label: 'Approved',           // Custom label
    variant: 'completed',         // Badge color
    icon: 'CheckCircle',
    tooltip: 'Approval completed'
  },
  'FAILED': {
    label: 'Rejected',
    variant: 'failed',
    icon: 'XCircle',
    tooltip: 'Approval rejected'
  },
  'RUNNING': {
    label: 'Under Review',
    variant: 'in_progress',
    icon: 'Clock',
    tooltip: 'Approval in progress'
  }
}
```

**Backend Responsibility:** Send standard statuses (`COMPLETED`, `FAILED`, `RUNNING`, `PENDING`, etc.). Frontend maps them using this configuration.

---

### DataFieldSchema (Form Field Definitions)

Defines configuration fields for nodes. The system auto-generates forms from these schemas.

the form that opens on the right side is generated from here

#### Basic Structure

```typescript
fields: {
  approvalType: {
    type: 'select',
    required: true,
    label: 'Approval Strategy',
    description: 'How many approvers must approve?',
    default: 'any',
    options: [
      { value: 'any', label: 'Any One Approver' },
      { value: 'all', label: 'All Approvers Must Approve' }
    ]
  }
}
```

#### Field Types

**Primitives:**
- `string`: Text input
- `number`: Number input
- `boolean`: Checkbox
- `date`: Date picker
- `time`: Time picker
- `email`: Email input with validation
- `url`: URL input with validation
- `json`: JSON editor

**Selection:**
- `select`: Single-select dropdown
- `radio`: Radio button group
- `multiselect`: Multi-select dropdown with tags

**Special:**
- `user`: User picker (fetches from API)
- `array`: Array input
- `object`: Nested object

#### Validation Rules

```typescript
validation: {
  min: 0,                    // Min value (numbers)
  max: 1000000,             // Max value (numbers)
  minLength: 1,             // Min length (strings/arrays)
  maxLength: 100,           // Max length (strings/arrays)
  pattern: '^[A-Z]+$',      // Regex (strings)
  enum: ['draft', 'published'], // Allowed values
  requiredWhen: {           // Conditional requirement
    field: 'approverSelection',
    value: 'roles'
  }
}
```

**`requiredWhen` Logic:** Field is required only when another field has a specific value.

Example:
```typescript
approverRoles: {
  type: 'multiselect',
  required: false,
  validation: {
    minLength: 1,
    requiredWhen: {
      field: 'approverSelection',
      value: 'roles'
    }
  }
}
```

#### UI Configuration

```typescript
ui: {
  widget: 'textarea',        // Force specific input type
  placeholder: 'Enter text...',
  hidden: false,
  disabled: false,
  visibleWhen: {            // Conditional visibility
    field: 'approverSelection',
    value: 'roles'
  }
}
```

**Conditional Visibility:** Field appears only when another field has a specific value.

#### Fetch Configuration (API Data)

For fields that load data from APIs (users, roles, etc.):

```typescript
fetch: {
  source: 'businessRoles',       // Data source identifier
  displayField: 'name',          // Field to show in dropdown
  valueField: 'id',              // Field to use as value
  storeFields: ['id', 'name', 'code'] // Fields to store
}
```
---

## Dynamic Node System

Nodes are rendered dynamically from schema definitions without hardcoded components.

### How It Works

1. **Schema Registration:** Backend provides WorkflowSchema with nodeSchemas
2. **Node Creation:** User adds node of type X from palette
3. **Dynamic Rendering:** Frontend reads nodeSchemas[X] and renders accordingly
4. **Form Generation:** Config panel auto-generates from dataSchema
5. **Validation:** Frontend validates using schema rules

### ContentFieldMapping

Controls how node data is displayed on the canvas.

```typescript
{
  type: 'keyValue',
  sourceField: 'approverRoles',
  label: 'Approvers',
  placeholder: 'Not configured',
  showIfEmpty: true,
  valueFormatter: (value, nodeData) => {
    if (Array.isArray(value) && value.length > 0) {
      const firstName = value[0]?.name || value[0];
      if (value.length === 1) return firstName;
      return `${firstName} +${value.length - 1} more`;
    }
    return 'No roles selected';
  }
}
```

**valueFormatter Function:**
- Transforms data for display
- Has access to field value and entire node data
- Returns formatted string or null (to hide)

**Use Cases:**
- Format arrays: "Role A +3 more"
- Transform enums: "any" → "Any One Approver"
- Show validation warnings: "⚠️ Not configured"

### Schema-Driven Handles

Connection points (handles) are generated from schema constraints.

**Auto-Generation:**
- Every node gets a target handle (incoming) and source handle (outgoing)
- Handle types are inferred from node position in workflow
- Connection validation uses `allowedSourceTypes` and `blockedTargetTypes`

**Connection Validation:**
```typescript
// Backend provides these constraints in schema
constraints: {
  allowedSourceTypes: ['approval', 'notification'],
  blockedTargetTypes: ['trigger']
}
```

Frontend prevents invalid connections in real-time.

### Constraint-Based Behavior

Node behavior is controlled by constraints, not hardcoded logic.

**Examples:**

**Deletability:**
```typescript
constraints: { deletable: "if-disconnected" }
```
- User sees disabled delete button when node has outgoing connections
- Tooltip explains: "Cannot delete node with outgoing connections"

**Duplication:**
```typescript
constraints: { canDuplicate: false }
```
- Duplicate button is hidden for this node type
- Useful for trigger nodes (only one per workflow)

**Add Restrictions:**
```typescript
constraints: { canAdd: false }
```
- Step palette hides this node type
- Prevents adding more nodes of this type

---

## Workflow Execution & Visualization

The system visualizes live workflow execution with real-time status updates.

### Data Flow

1. **User Submits Workflow:** Frontend sends nodes/edges to backend
2. **Backend Executes:** Workflow engine processes steps
3. **Status Updates:** Backend sends execution status for each step
4. **Frontend Visualizes:** Nodes and edges update with status indicators

### Expected API Response

Backend should provide execution status for each workflow step:

```typescript
{
  workflowRunId: "run-12345",
  steps: [
    {
      step_id: "approval-node-1",
      status: "COMPLETED",
      started_at: "2024-01-15T10:00:00Z",
      completed_at: "2024-01-15T10:05:00Z",
      assignee: { id: 1, name: "John Doe" },
      result: { action: "approved", comment: "Looks good" }
    },
    {
      step_id: "approval-node-2",
      status: "RUNNING",
      started_at: "2024-01-15T10:05:00Z",
      assignee: { id: 2, name: "Jane Smith" }
    },
    {
      step_id: "approval-node-3",
      status: "PENDING"
    }
  ]
}
```

**Required Fields:**
- `step_id`: Matches node ID from workflow definition
- `status`: Workflow execution status (see below)

**Optional Fields:**
- `started_at`, `completed_at`: Timestamps
- `assignee`: Who's working on this step
- `result`: Step outcome data

### Workflow Statuses

Standard statuses the backend should send:

- `PENDING`: Step hasn't started
- `RUNNING`: Step is currently executing
- `COMPLETED`: Step finished successfully
- `FAILED`: Step failed/rejected
- `WAITING`: Step is waiting (e.g., for user input)
- `PAUSED`: Step execution paused
- `SKIPPED`: Step was skipped (conditional logic)

### Status Mapping

Each node type can customize how statuses are displayed using `executionStatusMapping`.

**Example: Approval Node**

Backend sends: `COMPLETED`
Frontend displays: "Approved" with green checkmark

Backend sends: `FAILED`
Frontend displays: "Rejected" with red X

**Configuration:**
```typescript
executionStatusMapping: {
  'COMPLETED': {
    label: 'Approved',
    variant: 'completed',
    icon: 'CheckCircle',
    tooltip: 'Approval completed'
  },
  'FAILED': {
    label: 'Rejected',
    variant: 'failed',
    icon: 'XCircle',
    tooltip: 'Approval rejected'
  }
}
```

### Status Aggregation for Groups

Group nodes aggregate status from their children:

**Rules:**
- Any child `FAILED` → Group is `FAILED`
- Any child `RUNNING` → Group is `RUNNING`
- All children `COMPLETED` → Group is `COMPLETED`
- Otherwise → Group is `PENDING`

**Backend Responsibility:**
- Send individual status for each child node
- Frontend automatically aggregates for groups
- No need to send separate group status

### Visual Indicators

**Node Indicators:**
- Colored border (green=completed, red=failed, yellow=running)
- Status badge in top-right corner
- Execution icon (checkmark, X, clock)
- Tooltip with detailed status

**Edge Indicators:**
- Edge color changes based on source/target status
- Animated edges for running workflows
- Dashed edges for pending connections

---

## Backend Integration Points

### 1. Workflow Definition (Save/Load)

**Format:** Standard ReactFlow nodes and edges arrays.

**Request to Save Workflow:**
```json
{
  "workflow_id": "wf-123",
  "name": "CAPEX Approval Workflow",
  "type": "capex_approval",
  "nodes": [
    {
      "id": "trigger-1",
      "type": "eventsTrigger",
      "position": { "x": 300, "y": 100 },
      "data": {
        "nodeType": "eventsTrigger",
        "label": "On Proposal Submit",
        "entity": "proposal",
        "event": "submit"
      }
    },
    {
      "id": "approval-1",
      "type": "approval",
      "position": { "x": 300, "y": 300 },
      "data": {
        "nodeType": "approval",
        "label": "Manager Approval",
        "approvalType": "any",
        "approverSelection": "roles",
        "approverRoles": [
          { "id": 1, "name": "Manager", "code": "MGR" }
        ]
      }
    }
  ],
  "edges": [
    {
      "id": "e-trigger-1-approval-1",
      "source": "trigger-1",
      "sourceHandle": "eventsTrigger-source",
      "target": "approval-1",
      "targetHandle": "approval-target",
      "type": "buttonEdge"
    }
  ]
}
```

**Response When Loading:**
```json
{
  "workflow_id": "wf-123",
  "nodes": [...],
  "edges": [...]
}
```

### 2. Conditional Rules Structure

Conditions are stored in node data under the `conditionals` key.

**Example Node Data with Conditions:**
```json
{
  "id": "approval-1",
  "type": "approval",
  "data": {
    "label": "Budget Approval",
    "approvalType": "any",
    "conditionals": {
      "groups": [
        {
          "conditions": [
            {
              "field": "budget_value",
              "operator": "greater_than",
              "value": 50000
            },
            {
              "field": "urgency",
              "operator": "equals",
              "value": "high"
            }
          ]
        },
        {
          "conditions": [
            {
              "field": "department",
              "operator": "equals",
              "value": "finance"
            }
          ]
        }
      ]
    }
  }
}
```
