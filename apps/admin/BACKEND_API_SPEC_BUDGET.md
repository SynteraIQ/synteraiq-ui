# Backend API Specification: Budget Overview API

## Overview
The frontend requires a comprehensive budget API to display accurate budget information in the Proposal and Approval modules. Currently, budget data is hardcoded and needs to be dynamically fetched from the backend.

## Required Endpoints

### 1. Get Budget Overview
**Endpoint:** `GET /api/v1/finance/budget/overview`

**Note:** Budget should be a separate router/module as it's a cross-cutting concern that may be used across multiple modules (capex, opex, projects, etc.)

**Query Parameters:**
```typescript
{
  fiscal_year?: string;      // e.g., "2024-2025", defaults to current FY
  department?: string;       // Filter by department
  budget_type?: string;      // "capex" | "opex" | "all"
  workspace_id?: string;     // Workspace context
  project_id?: string;       // Optional: for project-specific budget
  cost_center?: string;      // Optional: cost center code
}
```

**Response:**
```json
{
  "currency": {
    "code": "INR",           // ISO 4217 currency code
    "symbol": "₹",           // Currency symbol for display
    "locale": "en-IN",       // Locale for formatting
    "decimal_places": 2      // Number of decimal places
  },
  "budget": {
    "total_budget": 50000000,
    "allocated_budget": 35000000,
    "available_budget": 15000000,
    "fiscal_year": "2024-2025",
    "start_date": "2024-04-01",
    "end_date": "2025-03-31"
  },
  "breakdown": {
    "approved": {
      "amount": 25000000,
      "count": 15,
      "percentage": 50.0
    },
    "pending": {
      "amount": 10000000,
      "count": 8,
      "percentage": 20.0
    },
    "rejected": {
      "amount": 5000000,
      "count": 5,
      "percentage": 10.0
    },
    "on_hold": {
      "amount": 3000000,
      "count": 3,
      "percentage": 6.0
    },
    "draft": {
      "amount": 2000000,
      "count": 10,
      "percentage": 4.0
    }
  },
  "categories": {
    "budgeted": {
      "amount": 30000000,
      "count": 20,
      "percentage": 60.0
    },
    "unbudgeted": {
      "amount": 20000000,
      "count": 21,
      "percentage": 40.0
    }
  },
  "departments": [
    {
      "name": "IT",
      "allocated_budget": 15000000,
      "used_budget": 10000000,
      "available_budget": 5000000
    },
    {
      "name": "Operations",
      "allocated_budget": 20000000,
      "used_budget": 15000000,
      "available_budget": 5000000
    }
  ],
  "metadata": {
    "last_updated": "2024-01-15T10:30:00Z",
    "calculation_method": "fiscal_year_based",
    "includes_commitments": true
  }
}
```

### 2. Get Currency Configuration
**Endpoint:** `GET /api/v1/settings/currency`

### 3. Get Department Budgets
**Endpoint:** `GET /api/v1/finance/budget/departments`

**Query Parameters:**
```typescript
{
  fiscal_year?: string;
  budget_type?: string;      // "capex" | "opex" | "all"
}
```

**Response:**
```json
{
  "departments": [
    {
      "id": "dept_001",
      "name": "IT",
      "code": "IT",
      "total_budget": 15000000,
      "allocated_budget": 10000000,
      "committed_budget": 3000000,
      "spent_budget": 7000000,
      "available_budget": 5000000,
      "budget_utilization_percentage": 66.67,
      "cost_centers": [
        {
          "code": "IT-001",
          "name": "Infrastructure",
          "budget": 8000000
        }
      ]
    }
  ],
  "summary": {
    "total_budget": 50000000,
    "total_allocated": 35000000,
    "total_available": 15000000
  }
}
```

### 4. Get Budget History/Trends
**Endpoint:** `GET /api/v1/finance/budget/trends`

**Query Parameters:**
```typescript
{
  period?: string;           // "monthly" | "quarterly" | "yearly"
  start_date?: string;
  end_date?: string;
  department?: string;
  budget_type?: string;
}
```

**Response:**
```json
{
  "default_currency": {
    "code": "INR",
    "symbol": "₹",
    "locale": "en-IN",
    "decimal_places": 2,
    "position": "prefix",        // "prefix" or "suffix"
    "thousand_separator": ",",
    "decimal_separator": ".",
    "format_pattern": "₹ #,##,##0.00"  // For Indian numbering system
  },
  "supported_currencies": [
    {
      "code": "INR",
      "symbol": "₹",
      "name": "Indian Rupee"
    },
    {
      "code": "USD",
      "symbol": "$",
      "name": "US Dollar"
    },
    {
      "code": "EUR",
      "symbol": "€",
      "name": "Euro"
    }
  ],
  "exchange_rates": {
    "base": "INR",
    "rates": {
      "USD": 0.012,
      "EUR": 0.011
    },
    "last_updated": "2024-01-15T00:00:00Z"
  }
}
```

## Implementation Requirements

### 1. Budget Calculation Logic
- **Total Budget**: Should be fetched from fiscal year budget allocation
- **Budget Requested**: Sum of amounts from proposals with status `pending_approval` or `submitted`
- **Budget Approved**: Sum of amounts from proposals with status `approved`
- **Budget Available**: `Total Budget - Budget Approved - Budget Committed`

### 2. Currency Handling
- All monetary values should be stored in the smallest unit (e.g., paise for INR, cents for USD)
- Backend should handle currency conversion if multiple currencies are supported
- Currency configuration should be workspace/organization specific

### 3. Real-time Updates
- Budget values should be recalculated when:
  - A proposal is approved/rejected
  - A new proposal is submitted
  - Budget allocation is modified
  - Fiscal year changes

### 4. Permissions & Security
- Budget overview should respect user permissions
- Department-level budget should only be visible to authorized users
- Sensitive financial data should be masked for users without proper access

### 5. Caching Strategy
- Budget overview can be cached for 5 minutes
- Cache should be invalidated on any budget-affecting transaction
- Use ETags for conditional requests

## Suggested Backend Architecture

### Separate Budget Module Structure:
```
api_gateway/
├── routers/
│   └── finance/
│       ├── budget/           # New separate budget router
│       │   ├── __init__.py
│       │   ├── router.py     # Main budget routes
│       │   ├── overview.py   # Overview endpoints
│       │   ├── departments.py # Department budget endpoints
│       │   └── trends.py     # Budget trends/analytics
│       ├── capex/           # Existing capex router
│       └── opex/            # Future opex router

core_platform/
├── services/
│   └── finance/
│       ├── budget/          # New budget service
│       │   ├── __init__.py
│       │   ├── budget_service.py
│       │   ├── budget_calculator.py
│       │   ├── currency_service.py
│       │   └── fiscal_year_service.py
│       └── capex/           # Existing capex service
```

### Why Separate Budget Module?
1. **Reusability**: Budget logic can be used across capex, opex, projects
2. **Separation of Concerns**: Budget is a distinct domain
3. **Scalability**: Easier to extend budget features independently
4. **Maintenance**: Clear boundaries between budget and proposal/approval logic
5. **Performance**: Budget calculations can be optimized/cached separately

## Frontend Integration Points

### New Feature Structure:
```
src/features/
├── budget/                  # New budget feature module
│   ├── api/
│   │   ├── useFetchBudgetOverview.ts
│   │   ├── useFetchDepartmentBudgets.ts
│   │   └── useFetchBudgetTrends.ts
│   ├── model/
│   │   ├── types.ts        # Budget types
│   │   └── mappers.ts      # Budget data mappers
│   └── utils/
│       └── budget-utils.ts  # Budget calculations
├── proposals/               # Existing
└── approvals/               # Existing
```

### Update Required Files:
1. `/src/features/budget/api/useFetchBudgetOverview.ts` - New hook to fetch budget data
2. `/src/features/budget/model/types.ts` - Add budget and currency types
3. `/src/providers/ProposalIQContext.tsx` - Integrate budget API
4. `/app/[slug]/finance/capex/proposals/sidebars/ProposalInsightsPanel.tsx` - Use real budget data

### Example Frontend Implementation:
```typescript
// useFetchBudgetOverview.ts
export const useFetchBudgetOverview = (params?: BudgetParams) => {
  return useQuery({
    queryKey: ['budget-overview', params],
    queryFn: async () => {
      const response = await fetchClient('/finance/capex/budget/overview', {
        params
      });
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// In ProposalInsightsPanel.tsx
const { data: budgetData } = useFetchBudgetOverview({
  fiscal_year: currentFiscalYear,
  category: 'capex'
});

const formatCurrency = (amount: number) => {
  const { symbol, locale, decimal_places } = budgetData?.currency || {};
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: budgetData?.currency?.code || 'INR',
    minimumFractionDigits: decimal_places,
    maximumFractionDigits: decimal_places
  }).format(amount);
};
```

## Error Handling
- Return appropriate HTTP status codes
- Include detailed error messages for debugging
- Handle cases where budget is not configured
- Provide fallback values for missing data

## Testing Requirements
1. Unit tests for budget calculation logic
2. Integration tests for API endpoints
3. Performance tests for large datasets
4. Currency conversion accuracy tests
5. Permission-based access tests

## Timeline & Priority
- **Priority**: High
- **Estimated Implementation**: 3-5 days
- **Dependencies**: 
  - Currency configuration module
  - Fiscal year management
  - User permission system

## Notes for Backend Team
1. Consider using a dedicated financial calculation library for accuracy
2. Implement audit logging for all budget-related operations
3. Ensure ACID compliance for budget transactions
4. Consider implementing budget alerts/notifications
5. Plan for multi-currency support even if initially using single currency

## Questions for Backend Team
1. Is there an existing fiscal year management system?
2. How are department budgets currently allocated?
3. Are there any compliance requirements for financial data?
4. Should we support budget forecasting/projections?
5. Do we need approval workflows for budget modifications?