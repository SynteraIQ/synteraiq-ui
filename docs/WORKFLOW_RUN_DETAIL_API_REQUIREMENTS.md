# Workflow Run Detail API Requirements

## Context
This document describes what the frontend needs when displaying workflow details in the Proposal and Approval sidebars. Currently, the frontend has to transform the backend response - let's eliminate this need.

## API Endpoint
`GET /api/v1/finance/capex/workflows/runs/{workflow_run_id}`

## Current Issues with Backend Response

### 1. Assignee Information is Nested and Inconsistent
**Current Structure:**
```json
{
  "assigned_to": null,  // Always null at step level
  "context": {
    "assigned_to": ["e3a75703-fd13-4ec7-860e-77e82b49ecd5"]  // Array of IDs in context
  }
}
```

**What Frontend Needs:**
```json
{
  "assigned_to_id": "e3a75703-fd13-4ec7-860e-77e82b49ecd5",  // Single ID
  "assigned_to_name": "John Doe",  // Human-readable name
  "assigned_to_email": "john.doe@company.com"  // Email for display
}
```

### 2. Missing Human-Readable Names
**Current:** Only provides IDs for users
**Needed:** Include display names for all user references

### 3. Nested Context Data
**Current:** Important data buried in nested `context` objects
**Needed:** Flatten critical fields to top level of each step

## Ideal Workflow Run Detail Response

```json
{
  "success": true,
  "data": {
    // Workflow Run Information
    "id": "5da35d92-531f-48ff-bd40-6c73fe9231a9",
    "run_number": "WF-d0e0fa17-20250903233857",
    "workflow_definition_id": "dea24aed-1afc-4e23-bef6-f15a6497b86b",
    "workflow_definition_name": "Capex Approval Workflow",  // ❌ Missing
    
    // Status
    "status": "running",
    "status_semantic": "processing",  // ❌ Missing - for UI styling
    "status_label": "In Progress",    // ❌ Missing - human readable
    
    // Entity Information
    "entity_type": "capex_proposal",
    "entity_id": "d0e0fa17-cf8c-4c59-beb5-57c12e93c49c",
    "entity_no": "CAPEX-202509032338",      // ✅ In context, needs flattening
    "entity_name": "WhatsApp Chatbot for GHIAL",  // ✅ In context, needs flattening
    
    // Business Context
    "amount": 3.0,                    // ✅ In context, needs flattening
    "amount_display": "₹3.0 L",       // ❌ Missing - formatted amount
    "category": "unbudgeted",         // ✅ In context, needs flattening
    "priority": "medium",              // ✅ In context, needs flattening
    "priority_display": "Medium",      // ❌ Missing - formatted priority
    
    // People (with names, not just IDs)
    "started_by_id": "e3a75703-fd13-4ec7-860e-77e82b49ecd5",
    "started_by_name": "Jane Smith",   // ❌ Missing
    "started_by_email": "jane@company.com",  // ❌ Missing
    
    "submitter_id": "e3a75703-fd13-4ec7-860e-77e82b49ecd5",  // ✅ In context
    "submitter_name": "Jane Smith",    // ❌ Missing
    
    // Organization
    "workspace_id": "ba857c0b-9b12-42cf-9e4a-59209283af19",
    "workspace_name": "GHIAL",         // ❌ Missing
    "department_id": "dept-123",       // ❌ Missing
    "department_name": "IT",           // ❌ Missing
    
    // Progress Summary
    "current_step": {                  // ❌ Currently just null or step_id
      "id": "approval_gm_1",
      "name": "General Manager Approval",
      "number": 1,
      "assignee_id": "e3a75703-fd13-4ec7-860e-77e82b49ecd5",
      "assignee_name": "John Doe"
    },
    "total_steps": 4,                  // ❌ Missing - calculated
    "completed_steps": 0,              // ❌ Missing - calculated
    "progress_percentage": 0,          // ❌ Missing - calculated
    
    // Timestamps
    "started_at": "2025-09-04T06:38:57.829554+00:00",
    "completed_at": null,
    "updated_at": "2025-09-04T06:38:57.829554+00:00",  // ❌ Missing
    
    // Steps Array - Simplified Structure
    "steps": [
      {
        "id": "c5f5bfdd-d522-4788-b1d0-1aa7dffca482",
        "step_id": "approval_gm_1",
        "step_name": "General Manager Approval",
        "step_type": "approval",
        "sequence": 1,              // ❌ Missing - step order
        
        // Status
        "status": "pending",
        "status_semantic": "neutral",  // ❌ Missing
        "status_label": "Pending",     // ❌ Missing
        
        // Assignee (flattened, not nested)
        "assigned_to_id": "e3a75703-fd13-4ec7-860e-77e82b49ecd5",  // ❌ Need to flatten
        "assigned_to_name": "John Doe",     // ❌ Missing
        "assigned_to_email": "john@company.com",  // ❌ Missing
        "assigned_on": "2025-09-04T06:38:57.841039+00:00",  // ✅ In context
        
        // Approver (who actually completed it)
        "completed_by_id": null,
        "completed_by_name": null,          // ❌ Missing
        
        // Role/Level Information
        "role": "GM",                        // ✅ In context.step_config
        "level": 1,                          // ✅ In context.step_config
        "required": true,                    // ✅ In context.step_config
        
        // SLA/Timing
        "due_date": "2025-09-06T06:38:57.781204+00:00",  // ✅ In context
        "sla_status": "on_track",           // ✅ In context
        "sla_status_semantic": "success",   // ❌ Missing - for UI styling
        "timeout_hours": 48,                 // ✅ In context.step_config
        "days_pending": 1,                   // ❌ Missing - calculated
        
        // Timestamps
        "started_at": null,
        "completed_at": null,
        
        // Metadata
        "amount_threshold": 3.0,            // ✅ In context
        "can_approve": true,                 // ❌ Missing - based on current user
        "can_reject": true,                  // ❌ Missing
        "can_delegate": false,               // ❌ Missing
        
        // Error handling
        "error_message": null,
        "retry_count": 0
      }
      // ... more steps
    ]
  },
  "message": "Workflow run retrieved",
  "timestamp": "2025-09-04T11:31:14.735753"
}
```

## Key Requirements

### 1. Flatten Nested Data
- Move `context.assigned_to[0]` → `assigned_to_id` at step level
- Move `context.step_config.*` → top level of step
- Move `context.proposal_*` → top level of workflow run

### 2. Add Display Names
- For every ID field, include a corresponding `_name` field
- Users: `started_by_name`, `assigned_to_name`, `completed_by_name`
- Organizations: `workspace_name`, `department_name`

### 3. Add Semantic Status Fields
- `status_semantic`: For consistent UI styling ('success', 'error', 'warning', 'processing', 'neutral')
- `status_label`: Human-readable status text
- `sla_status_semantic`: For SLA badge colors

### 4. Calculate Summary Fields
- `total_steps`: Count of all steps
- `completed_steps`: Count of completed steps
- `progress_percentage`: (completed_steps / total_steps) * 100
- `days_pending`: Days since step started or was assigned

### 5. Format Display Values
- `amount_display`: "₹3.0 L" (formatted currency)
- `priority_display`: "Medium" (formatted priority)
- Dates in ISO format (already good)

### 6. Add User Permissions
For each step, indicate what actions the current user can take:
- `can_approve`: boolean
- `can_reject`: boolean
- `can_delegate`: boolean
- `can_comment`: boolean

### 7. Simplify Step Structure
- Single `assigned_to_id` instead of array in context
- Flatten `step_config` properties to step level
- Remove deeply nested `context` object

## Benefits of These Changes

1. **No Frontend Transformation Needed**: Data is ready to display
2. **Better Performance**: No client-side processing
3. **Cleaner Code**: Remove `convertWorkflowRun` function
4. **Consistent UI**: Semantic status fields ensure uniform styling
5. **Better UX**: Display names instead of IDs
6. **Type Safety**: Simpler, flatter structure is easier to type

## Migration Path

1. **Phase 1**: Add new fields alongside existing structure
2. **Phase 2**: Frontend uses new fields, falls back to old if needed
3. **Phase 3**: Remove old nested structure once frontend migrated

## Example Usage in Frontend

```typescript
// Current (with transformation)
const assignedTo = step.context?.assigned_to?.[0] || step.assigned_to;
const roleName = step.context?.step_config?.role;

// Proposed (direct usage)
const assignedTo = step.assigned_to_name;
const roleName = step.role;
```

This eliminates all data transformation needs in the frontend!