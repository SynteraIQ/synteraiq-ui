# Workflow Run List API Requirements for Backend

## Current Backend Response Analysis
Based on the workflow run detail response, the backend already provides most of the needed data structure. This document outlines what's needed for the **LIST** endpoint specifically.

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

### WorkflowRunListItem Structure

Based on the current backend response, here's what we need for each item in the list view:

```typescript
interface WorkflowRunListItem {
  // Core Identifiers (✅ Already provided)
  id: string;                        // Workflow run ID
  run_number: string;                // Human-readable run number 
  workflow_definition_id: string;    // Template/definition ID
  workflow_definition_name?: string; // ❌ NEEDED: Template name (e.g., "Capex Approval Workflow")
  
  // Entity Information
  entity_type: 'capex_proposal' | 'capex_approval' | 'aop_upload';
  entity_id: string;                 // ID of the proposal/approval/etc.
  entity_no: string;                 // Entity number (e.g., "PR-2025-0001")
  entity_name: string;               // Name of the entity (e.g., "IT Infrastructure Upgrade")
  
  // Status Information
  status: 'running' | 'completed' | 'failed' | 'cancelled' | 'pending';
  statusSemantic: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral';
  statusLabel: string;               // Human-readable status (e.g., "In Progress", "Approved")
  
  // Progress Information
  current_step: string | null;       // Current step ID
  current_step_name: string | null;  // Current step name (e.g., "Manager Approval")
  current_step_number: number;       // Current step number (e.g., 2)
  total_steps: number;               // Total number of steps
  completed_steps: number;           // Number of completed steps
  progress_percentage: number;       // 0-100 progress percentage
  
  // Business Context
  department_id: string;
  department_name: string;
  workspace_id: string;
  workspace_name: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  priority_display: string;          // Formatted priority (e.g., "High Priority")
  category: string;                  // Business category (e.g., "unbudgeted", "budgeted")
  
  // Financial Information
  amount: number;                    // Raw amount value
  amount_display: string;            // Formatted amount (e.g., "₹12.5 L")
  currency: string;                  // Currency code (e.g., "INR")
  amount_unit: string;               // Unit (e.g., "LACS")
  
  // People
  started_by: string;               // User ID who started the workflow
  started_by_name: string;           // User name who started
  current_assignee: string | null;   // Current assignee user ID
  current_assignee_name: string | null; // Current assignee name
  requester_id: string;             // Original requester ID
  requester_name: string;            // Original requester name
  
  // Timestamps
  started_at: string;                // ISO 8601 timestamp
  completed_at: string | null;       // ISO 8601 timestamp
  updated_at: string;                // Last update timestamp
  
  // SLA/TAT Information
  sla_status: 'on_track' | 'at_risk' | 'breached' | null;
  sla_percentage: number | null;     // Percentage of SLA consumed (0-100+)
  due_date: string | null;           // ISO 8601 timestamp
  days_pending: number;              // Days since started/last action
  business_days_pending: number;     // Business days only
  estimated_completion: string | null; // Estimated completion date
  
  // Additional Metadata
  has_attachments: boolean;
  attachment_count: number;
  has_comments: boolean;
  comment_count: number;
  is_locked: boolean;
  locked_by: string | null;
  lock_reason: string | null;
  
  // Error Information (if failed)
  error_message: string | null;
  failed_at_step: string | null;
  retry_count: number;
  
  // Actions Available
  available_actions: string[];       // ['approve', 'reject', 'cancel', 'retry']
  can_view: boolean;
  can_edit: boolean;
  can_cancel: boolean;
  can_retry: boolean;
}
```

## Search Functionality

The `search` parameter should search across:
- Entity name
- Entity number
- Department name
- Requester name
- Current assignee name
- Workflow definition name
- Current step name

## Sorting Options

Support sorting by:
- `started_at` - When workflow started (default)
- `updated_at` - Last activity
- `due_date` - SLA due date
- `amount` - Financial amount
- `priority` - Priority level
- `progress` - Progress percentage
- `entity_name` - Alphabetical by entity name
- `entity_no` - By entity number

## Filter Combinations

Common filter combinations frontend will use:
1. **My Pending Actions**: `current_assignee={user_id}&status=running`
2. **Department Workflows**: `department_id={dept_id}`
3. **Overdue Workflows**: `sla_status=breached&status=running`
4. **Recent Completions**: `status=completed&date_from={7_days_ago}`
5. **High Priority Pending**: `priority=high&status=running`

## Display Requirements

### List View
The frontend will display workflow runs in a table/card format showing:
- Entity name and number
- Current status with semantic badge
- Progress bar or step indicator (e.g., "Step 3 of 5")
- Current assignee
- Amount
- SLA status indicator
- Days pending
- Quick actions (view, cancel, retry)

### Workflow Details Sidebar
When a workflow is selected, show:
- Full workflow timeline/steps
- Current and completed steps with timestamps
- Assignees for each step
- SLA information per step
- Comments and attachments
- Available actions based on user permissions

## Performance Considerations

1. **Pagination**: Always paginate, default page_size=10
2. **Minimal Payload**: Don't include full step details in list view
3. **Lazy Loading**: Step details loaded only when item selected
4. **Caching**: Include cache headers for filter metadata
5. **Real-time Updates**: Consider WebSocket for status changes

## Error Handling

Return appropriate error responses:
```json
{
  "success": false,
  "error": {
    "code": "INVALID_FILTER",
    "message": "Invalid status filter value",
    "details": {
      "field": "status",
      "valid_values": ["running", "completed", "failed", "cancelled"]
    }
  },
  "timestamp": "2025-01-04T10:00:00Z"
}
```

## Example API Call

```bash
GET /api/v1/finance/capex/workflows/runs?
  page=1&
  page_size=10&
  status=running&
  department_id=dept123&
  sort_by=due_date&
  sort_order=asc
```

## Notes for Backend Team

1. **Semantic Status**: Always provide both raw status and semantic status for consistent UI styling
2. **Display Values**: Provide formatted display values (amount_display, priority_display) alongside raw values
3. **Null Handling**: Use null for missing values, not empty strings
4. **Permissions**: Include action permissions based on current user's role
5. **Consistency**: Field names should match existing proposal/approval APIs for consistency
6. **Localization**: Consider adding locale support for formatted values
7. **Timezone**: All timestamps in UTC, frontend will handle timezone conversion