# Workflow Run List API Requirements for Backend

## Current Backend Response Analysis
Based on the actual workflow run detail response provided, the backend has a good structure. This document outlines what additional fields are needed for the **LIST** endpoint to display workflows efficiently in the UI.

## API Endpoint
`GET /api/v1/finance/capex/workflows/runs`

## Query Parameters
```typescript
{
  page?: number;           // Default: 1
  page_size?: number;      // Default: 10, Max: 50
  search?: string;         // Search across multiple fields
  status?: string;         // Filter by workflow status
  entity_type?: string;    // Filter by entity type (e.g., 'capex_proposal')
  department_id?: string;  // Filter by department
  workspace_id?: string;   // Filter by workspace
  date_from?: string;      // ISO date string
  date_to?: string;        // ISO date string
  sort_by?: string;        // Default: 'started_at'
  sort_order?: 'asc' | 'desc'; // Default: 'desc'
}
```

## Response Structure

### Paginated Response Wrapper
```json
{
  "success": true,
  "data": {
    "items": [...],         // Array of WorkflowRunListItem
    "pagination": {
      "page": 1,
      "page_size": 10,
      "total": 100,
      "total_pages": 10
    },
    "metadata": {
      "filters": {
        "statuses": ["running", "completed", "failed", "cancelled"],
        "departments": [
          { "id": "dept1", "name": "Finance" },
          { "id": "dept2", "name": "IT" }
        ],
        "workspaces": [
          { "id": "ws1", "name": "Corporate" }
        ]
      }
    }
  },
  "message": "Workflow runs fetched successfully",
  "timestamp": "2025-01-04T10:00:00Z"
}
```

## WorkflowRunListItem Structure

### Fields Already Available (from current response):
✅ **Core fields we have:**
- `id` - Workflow run ID
- `run_number` - Run number (e.g., "WF-d0e0fa17-20250903233857")
- `workflow_definition_id` - Definition ID
- `entity_type` - Type (capex_proposal)
- `entity_id` - Entity ID
- `status` - Current status (running, completed, etc.)
- `current_step` - Current step ID (currently null)
- `context` - Contains proposal details
- `started_at` - Start timestamp
- `completed_at` - Completion timestamp
- `started_by` - Starter user ID
- `workspace_id` - Workspace ID
- `steps` - Full step details (TOO HEAVY for list view)

### Additional Fields Needed for List View:

```typescript
interface WorkflowRunListItem {
  // Existing fields from backend (keep these)
  id: string;
  run_number: string;
  workflow_definition_id: string;
  entity_type: string;
  entity_id: string;
  status: string;
  started_at: string;
  completed_at: string | null;
  started_by: string;
  workspace_id: string;
  
  // From context (already available, just needs to be flattened)
  proposal_no: string;        // From context.proposal_no
  proposal_name: string;       // From context.proposal_name
  amount: number;             // From context.amount
  category: string;           // From context.category
  priority: string;           // From context.priority
  
  // ❌ NEW FIELDS NEEDED for list view:
  
  // Display names (not just IDs)
  workflow_definition_name: string;    // e.g., "Capex Approval Workflow"
  started_by_name: string;             // User name who started
  workspace_name: string;               // Workspace display name
  department_id: string;                // Department ID
  department_name: string;              // Department display name
  
  // Progress information (calculate from steps, don't include full steps)
  current_step_name: string | null;    // e.g., "General Manager Approval"
  current_step_number: number;         // e.g., 1 (which step we're on)
  total_steps: number;                 // e.g., 4 (total steps count)
  completed_steps: number;              // e.g., 0 (how many completed)
  progress_percentage: number;          // e.g., 0 (0-100)
  
  // Current assignee info (from current active step)
  current_assignee_id: string | null;  // User ID of current assignee
  current_assignee_name: string | null; // User name of current assignee
  
  // SLA/TAT Information (calculate from steps)
  sla_status: 'on_track' | 'at_risk' | 'breached' | null;
  next_due_date: string | null;        // Due date of current/next step
  days_pending: number;                 // Days since started
  
  // Semantic display helpers
  statusSemantic: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral';
  statusLabel: string;                 // Human-readable status
  priorityDisplay: string;              // e.g., "High Priority"
  amountDisplay: string;                // e.g., "₹3.0 L"
  
  // Summary counts (don't need full step details)
  has_attachments: boolean;
  attachment_count: number;
  has_comments: boolean;
  comment_count: number;
  
  // DO NOT INCLUDE in list view (too heavy):
  // ❌ steps - Full step array (only fetch when viewing details)
  // ❌ context - Can be flattened into top-level fields
  // ❌ account_id - Not needed for display
}
```

## Example Transformation

### Current Backend Response:
```json
{
  "id": "5da35d92-531f-48ff-bd40-6c73fe9231a9",
  "run_number": "WF-d0e0fa17-20250903233857",
  "status": "running",
  "context": {
    "amount": 3.0,
    "proposal_no": "CAPEX-202509032338",
    "proposal_name": "WhatsApp Chatbot for GHIAL",
    "priority": "medium"
  },
  "started_by": "e3a75703-fd13-4ec7-860e-77e82b49ecd5",
  "steps": [...]  // Full step details
}
```

### What Frontend Needs for List:
```json
{
  "id": "5da35d92-531f-48ff-bd40-6c73fe9231a9",
  "run_number": "WF-d0e0fa17-20250903233857",
  "status": "running",
  "statusSemantic": "processing",
  "statusLabel": "In Progress",
  
  // Flattened from context
  "proposal_no": "CAPEX-202509032338",
  "proposal_name": "WhatsApp Chatbot for GHIAL",
  "amount": 3.0,
  "amountDisplay": "₹3.0 L",
  "priority": "medium",
  "priorityDisplay": "Medium Priority",
  
  // Added display names
  "workflow_definition_name": "Capex Approval Workflow",
  "started_by": "e3a75703-fd13-4ec7-860e-77e82b49ecd5",
  "started_by_name": "John Doe",
  "department_name": "IT",
  "workspace_name": "GHIAL",
  
  // Progress (calculated from steps, not the full array)
  "current_step_name": "General Manager Approval",
  "current_step_number": 1,
  "total_steps": 4,
  "completed_steps": 0,
  "progress_percentage": 0,
  
  // Current assignee (from first pending step)
  "current_assignee_id": "e3a75703-fd13-4ec7-860e-77e82b49ecd5",
  "current_assignee_name": "Jane Smith",
  
  // SLA info
  "sla_status": "on_track",
  "next_due_date": "2025-09-06T06:38:57.781204+00:00",
  "days_pending": 1
}
```

## Key Requirements for Backend:

1. **Don't include full `steps` array in list view** - It's too heavy. Calculate summary fields instead.

2. **Flatten the `context` object** - Move important fields to top level for easier access.

3. **Add display names** - Don't just give IDs, include human-readable names for users, departments, workspaces.

4. **Calculate progress metrics** - Provide pre-calculated progress percentage and step counts.

5. **Include semantic status** - Help frontend display consistent status badges.

6. **Format display values** - Provide formatted amounts, dates, and priorities.

7. **Current assignee info** - Extract from the current pending step.

## Search Functionality

The `search` parameter should search across:
- `proposal_name` (from context)
- `proposal_no` (from context)
- `department_name`
- `started_by_name`
- `current_assignee_name`
- `run_number`

## Performance Optimization

1. **Lazy Loading**: Don't include `steps` array in list - only fetch when viewing details
2. **Calculated Fields**: Pre-calculate progress, SLA status, etc. on backend
3. **Caching**: Cache user names, department names to avoid repeated lookups
4. **Pagination**: Always paginate with reasonable defaults (10-20 items)

## Notes for Backend Team

Based on the current response structure:

1. The `context` object has good data - just needs to be flattened for list view
2. The `steps` array should NOT be included in list view (too heavy)
3. Calculate progress from steps on backend: 
   - Count total steps
   - Count completed steps (status = 'completed')
   - Find current step (first with status = 'pending' or 'running')
4. Extract current assignee from the active step's `context.assigned_to[0]`
5. Get SLA status from current step's `context.sla_status`
6. Add user/department/workspace names via joins or cached lookups

This will make the list view fast and efficient while providing all needed display information.