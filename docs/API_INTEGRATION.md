# API Integration Guide

## 🔌 Overview

This guide shows how to integrate real backend APIs with the SynteraIQ frontend, replacing mock data with live data.

## 📊 Analytics/Summary Endpoints

### CapEx Analytics Summary

**Frontend needs:** Proposal and approval status counts for the AI Insights dashboard

**Suggested Endpoint:**
```
GET /api/v1/finance/capex/analytics/summary
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "proposals": {
      "draft": 4,
      "pending": 5,
      "approved": 15,
      "rejected": 2,
      "hold": 1,
      "total": 27
    },
    "approvals": {
      "pending": 3,
      "approved": 8,
      "rejected": 1,
      "total": 12
    },
    "budget": {
      "total": "150000000",
      "spent": "127500000",
      "utilization": 85,
      "currency": "INR"
    },
    "metrics": {
      "avg_roi": 142,
      "active_proposals": 12,
      "pending_approvals": 3
    }
  },
  "timestamp": "2025-10-19T10:30:00Z"
}
```

**Frontend Integration:**

```typescript
// Create API hook: apps/admin/src/features/analytics/api/useFetchCapexSummary.ts
import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

export interface CapexSummaryData {
  proposals: {
    draft: number;
    pending: number;
    approved: number;
    rejected: number;
    hold: number;
    total: number;
  };
  approvals: {
    pending: number;
    approved: number;
    rejected: number;
    total: number;
  };
  budget: {
    total: string;
    spent: string;
    utilization: number;
    currency: string;
  };
  metrics: {
    avg_roi: number;
    active_proposals: number;
    pending_approvals: number;
  };
}

export const useFetchCapexSummary = () => {
  return useQuery<CapexSummaryData>({
    queryKey: ['capex', 'analytics', 'summary'],
    queryFn: async () => {
      const response = await fetchClient('/finance/capex/analytics/summary');
      if (!response.ok) {
        throw new Error('Failed to fetch CapEx analytics summary');
      }
      const data = await response.json();
      return data.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30 * 1000, // Refresh every 30 seconds
  });
};

// Use in component: apps/admin/app/[slug]/finance/capex/page.tsx
const CapExInsightsView = () => {
  const { data: analyticsData, isLoading, error } = useFetchCapexSummary();

  if (isLoading) return <LoadingSkeleton />;
  if (error) return <ErrorMessage />;
  if (!analyticsData) return null;

  return (
    <IQPanelView>
      {/* Use real data */}
      <MetricCard
        label="Total Spent"
        value={formatCurrency(analyticsData.budget.spent)}
        progress={{
          value: analyticsData.budget.utilization,
          color: colors.hex,
        }}
      />
      
      {/* Status cards with real counts */}
      <div className={approvedStyle.gradient}>
        <p>Approved: {analyticsData.proposals.approved}</p>
      </div>
    </IQPanelView>
  );
};
```

---

## 🏗️ Workspace Type Support

### Create/Update Workspace Endpoint

**Frontend sends:** Workspace type field

**Suggested Update:**
```python
# Backend: api_gateway/contracts/v1/core/workspace.py
class WorkspaceCreateRequest(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    type: str = "department"  # NEW FIELD
    is_default: bool = False

# Backend: core_platform/entities/org_unit.py
class Workspace(BaseEntity):
    name: str
    slug: str
    type: str  # "department" or "organization"
    # ... other fields
```

**Frontend already sends:**
```typescript
// From WorkspaceForm
{
  name: "GHAI",
  slug: "ghai",
  description: "GHAI Organization",
  type: "organization"  // or "department"
}
```

**API Call:**
```typescript
const { mutateAsync } = useMutateCreateWorkspace();

await mutateAsync({
  name: formData.name,
  slug: formData.slug,
  description: formData.description,
  type: formData.type, // "department" or "organization"
  is_default: false,
});
```

---

## 📈 Real-time Updates

### Option 1: TanStack Query Polling

```typescript
export const useFetchCapexSummary = () => {
  return useQuery({
    queryKey: ['capex', 'analytics', 'summary'],
    queryFn: fetchSummary,
    refetchInterval: 30 * 1000, // Poll every 30 seconds
    refetchOnWindowFocus: true,
  });
};
```

### Option 2: WebSocket (Future)

```typescript
// When backend implements WebSocket
import { useWebSocket } from '@/src/hooks/useWebSocket';

const { data, isConnected } = useWebSocket('/ws/capex/analytics');

useEffect(() => {
  if (data) {
    // Update UI with real-time data
    queryClient.setQueryData(['capex', 'analytics'], data);
  }
}, [data]);
```

---

## 🔄 Cache Invalidation

When mutations occur, invalidate related queries:

```typescript
import { useQueryClient, useMutation } from '@tanstack/react-query';

const queryClient = useQueryClient();

const { mutate } = useMutation({
  mutationFn: approveProposal,
  onSuccess: () => {
    // Invalidate analytics summary
    queryClient.invalidateQueries({ queryKey: ['capex', 'analytics', 'summary'] });
    
    // Invalidate proposal list
    queryClient.invalidateQueries({ queryKey: ['capex-proposals'] });
    
    // Invalidate approval list
    queryClient.invalidateQueries({ queryKey: ['capex-approvals'] });
    
    toast.success('Proposal approved successfully');
  },
  onError: (error) => {
    toast.error('Failed to approve proposal');
  },
});
```

---

## 🛡️ Error Handling

### API Error Response Format

**Backend should return:**
```json
{
  "success": false,
  "message": "Failed to fetch proposals",
  "error": {
    "code": "FETCH_ERROR",
    "details": "Database connection timeout"
  },
  "timestamp": "2025-10-19T10:30:00Z"
}
```

**Frontend handling:**
```typescript
export const useFetchCapexSummary = () => {
  return useQuery({
    queryKey: ['capex', 'analytics', 'summary'],
    queryFn: async () => {
      const response = await fetchClient('/finance/capex/analytics/summary');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch analytics');
      }
      
      const text = await response.text();
      if (!text) {
        // Handle empty response
        return getDefaultSummaryData();
      }
      
      const data = JSON.parse(text);
      return data.data;
    },
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
```

---

## 📋 Required Backend Endpoints

### Priority 1 (For Current UI):

1. **CapEx Analytics Summary**
   - `GET /api/v1/finance/capex/analytics/summary`
   - Returns proposal/approval status counts, budget metrics

2. **Workspace Type Support**
   - `POST /api/v1/core/workspaces` - Accept `type` field
   - `PUT /api/v1/core/workspaces/{id}` - Accept `type` field
   - `GET /api/v1/core/workspaces` - Return `type` field

### Priority 2 (Nice to Have):

3. **Field Engineer Analytics**
   - `GET /api/v1/engineering/field/analytics/summary`
   - Returns project count, document count, query metrics

4. **Knowledge Hub Analytics**
   - `GET /api/v1/knowledge/analytics/summary`
   - Returns document count, query count, knowledge score

5. **Account Activity Summary**
   - `GET /api/v1/accounts/{account_id}/activity/summary`
   - Returns completed, pending, in_progress counts

---

## 🎯 Migration Path

### Step 1: Add Backend Endpoints (Your Current Work)

```python
# Example: FastAPI endpoint
@router.get("/finance/capex/analytics/summary")
async def get_capex_summary(
    session: AsyncSession = Depends(get_async_session),
    current_user: CurrentUser = Depends(get_current_user)
):
    # Query database for counts
    proposals = await get_proposal_status_counts(session, current_user.account_id)
    approvals = await get_approval_status_counts(session, current_user.account_id)
    budget = await get_budget_summary(session, current_user.account_id)
    
    return {
        "success": True,
        "data": {
            "proposals": proposals,
            "approvals": approvals,
            "budget": budget,
            "metrics": calculate_metrics(proposals, approvals, budget)
        }
    }
```

### Step 2: Create Frontend Hook

```typescript
// apps/admin/src/features/analytics/api/useFetchCapexSummary.ts
export const useFetchCapexSummary = () => { /* as shown above */ };
```

### Step 3: Replace Mock Data

```typescript
// Before (mock data):
const analyticsData = {
  summary: {
    totalSpent: '₹127.5Cr',
    activeProposals: 12,
  }
};

// After (real data):
const { data: analyticsData, isLoading } = useFetchCapexSummary();

if (isLoading) return <LoadingSkeleton />;
```

### Step 4: Test & Verify

- Test error states
- Test loading states
- Test empty states
- Verify cache invalidation

---

## 🔧 Utility Functions

### Format Currency

```typescript
import { formatCurrency } from '@synteraiq/design-system';

// Already available in design system
formatCurrency(1275000000); // "₹127.5Cr"
```

### Format Dates

```typescript
import { formatDistanceToNow } from 'date-fns';

formatDistanceToNow(new Date(proposal.submitted_at), { addSuffix: true });
// "3 days ago"
```

---

## 📱 Query Keys Convention

Use consistent query keys for easy invalidation:

```typescript
// Analytics
['capex', 'analytics', 'summary']
['field', 'analytics', 'summary']
['knowledge', 'analytics', 'summary']

// Lists
['capex-proposals', page, page_size, status, search]
['capex-approvals', page, page_size, status]
['capex-projects', page, page_size]

// Details
['capex-proposal', proposalId]
['capex-approval', approvalId]
['capex-project', projectId]

// Workflows
['proposal-workflow', workflowRunId]
```

---

## 🎉 Benefits of This Approach

✅ **Type-safe** - TypeScript interfaces for all data  
✅ **Cached** - TanStack Query handles caching  
✅ **Real-time** - Easy to add polling or WebSocket  
✅ **Error handled** - Retry logic and error boundaries  
✅ **Optimistic updates** - Can add optimistic UI updates  
✅ **Offline support** - Cache persists across sessions  

---

## 📞 Need Help?

- Check existing API hooks in `apps/admin/src/features/*/api/`
- Reference `fetchClient` utility in `apps/admin/src/utils/api-client.ts`
- See TanStack Query docs: https://tanstack.com/query/latest

---

**Next Steps:** Implement backend endpoints, create frontend hooks, replace mock data, test thoroughly!

