# Linear-Style List Pages Standard

## 🎯 Consistent Pattern for ALL List Pages

Based on the Audit UI implementation, we're establishing a consistent pattern for all list pages across the application.

---

## 📋 List Pages to Update

### Priority 1: CapEx Module (Main Use Case)
1. ✅ **Audit Trail** - COMPLETE (reference implementation)
2. ⏳ **Proposals List** - Apply pattern
3. ⏳ **Approvals List** - Apply pattern
4. ⏳ **Projects List** - Apply pattern
5. ⏳ **AOP Upload List** - Apply pattern

### Priority 2: Account Management
6. ⏳ **Workspaces List** - Apply pattern
7. ⏳ **Roles List** - Apply pattern

### Priority 3: Knowledge/Docs (if needed)
8. ⏳ **Documents List** - Apply pattern (if uses list view)

---

## 🎨 Standard Pattern (Linear-Style)

### 1. **Data Fetching Strategy**

```tsx
// Fetch more data upfront for client-side filtering
const { data: response, isLoading } = useFetchItems({
  limit: 500,  // Fetch enough for good filtering
  offset: 0
});
const allItems = response?.items || [];
```

**Rationale:**
- Better UX: Instant filtering
- Acceptable: 500 items ~50-100KB
- Cached: React Query handles caching

---

### 2. **Filter State**

```tsx
// Multiple filters
const [timeFilter, setTimeFilter] = useState<string>('30');  // Default: Last 30 days
const [statusFilter, setStatusFilter] = useState<string | null>(null);
const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
const [userFilter, setUserFilter] = useState<string | null>(null);
```

**Filters by Entity Type:**

| Entity | Filter 1 (Time) | Filter 2 (Status) | Filter 3 (Category) | Filter 4 (User/Dept) |
|--------|----------------|-------------------|---------------------|----------------------|
| Proposals | Last 30 days | Status | Category | Requested By |
| Approvals | Last 30 days | Status | Category | Requested By |
| Projects | Last 30 days | Status | Type | Department |
| AOP Uploads | Last 30 days | Status | Type | Uploaded By |
| Workspaces | - | Status | Type | - |
| Roles | - | Status | - | - |

---

### 3. **Client-Side Filtering**

```tsx
const filteredItems = useMemo(() => {
  let filtered = allItems;
  
  // Time filter
  if (timeFilter !== 'all') {
    const daysAgo = parseInt(timeFilter);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysAgo);
    filtered = filtered.filter(item => new Date(item.created_at) >= cutoff);
  }
  
  // Status filter
  if (statusFilter) {
    filtered = filtered.filter(item => item.status === statusFilter);
  }
  
  // Category filter
  if (categoryFilter) {
    filtered = filtered.filter(item => item.category === categoryFilter);
  }
  
  // User filter
  if (userFilter) {
    filtered = filtered.filter(item => item.created_by === userFilter);
  }
  
  return filtered;
}, [allItems, timeFilter, statusFilter, categoryFilter, userFilter]);
```

---

### 4. **Infinite Scroll**

```tsx
// Infinite scroll state
const [itemsToShow, setItemsToShow] = useState<number>(50);

// Display first N items
const displayedItems = useMemo(() => {
  return filteredItems.slice(0, itemsToShow);
}, [filteredItems, itemsToShow]);

const hasMore = displayedItems.length < filteredItems.length;

// Reset when filters change
const resetScroll = () => setItemsToShow(50);
```

---

### 5. **Top Filter Bar**

```tsx
<div className="flex items-center justify-between gap-3">
  {/* Left: Info + count */}
  <div className="flex items-center gap-2">
    <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
    <p className={linearTokens.text.body.small}>
      {totalFilteredCount === totalCount 
        ? `${totalCount} items` 
        : `Showing ${totalFilteredCount} of ${totalCount} items`}
      {anyFiltersActive && (
        <span className="text-primary ml-1">
          • {activeFilterCount} filter(s) active
        </span>
      )}
    </p>
  </div>
  
  {/* Right: Filters */}
  <div className="flex items-center gap-2">
    {/* Time Filter */}
    <select
      value={timeFilter}
      onChange={(e) => { setTimeFilter(e.target.value); resetScroll(); }}
      className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
    >
      <option value="7">Last 7 days</option>
      <option value="30">Last 30 days</option>
      <option value="90">Last 90 days</option>
      <option value="all">All time</option>
    </select>
    
    {/* Status Filter (entity-specific) */}
    <select
      value={statusFilter || 'all'}
      onChange={(e) => { setStatusFilter(e.target.value === 'all' ? null : e.target.value); resetScroll(); }}
      className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
    >
      <option value="all">All Status</option>
      {/* Entity-specific options */}
    </select>
    
    {/* Category/Type Filter (entity-specific) */}
    <select
      value={categoryFilter || 'all'}
      onChange={(e) => { setCategoryFilter(e.target.value === 'all' ? null : e.target.value); resetScroll(); }}
      className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
    >
      <option value="all">All Categories</option>
      {/* Entity-specific options */}
    </select>
    
    {/* Clear Button */}
    {anyFiltersActive && (
      <Button variant="ghost" size="sm" onClick={clearAllFilters} className="h-8 text-xs">
        Clear
      </Button>
    )}
  </div>
</div>
```

---

### 6. **Custom Table** (Not DataTable)

```tsx
<div className="border border-border/40 rounded-lg overflow-hidden">
  <table className="w-full">
    <thead className="bg-muted/30 border-b border-border/40">
      <tr>
        <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: 'XXpx'}}>
          Column 1
        </th>
        {/* More columns */}
      </tr>
    </thead>
    <tbody>
      {displayedItems.map((item) => (
        <tr 
          key={item.id}
          onClick={() => setSelectedItem(item)}
          className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors ${
            selectedItem?.id === item.id ? 'bg-muted/50' : ''
          }`}
        >
          <td className="px-4 py-3">
            {/* Cell content */}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
```

---

### 7. **Load More Button**

```tsx
{hasMore && (
  <div className="flex justify-center py-4">
    <Button
      variant="outline"
      onClick={() => setItemsToShow(prev => prev + 50)}
      className="h-9 text-sm"
    >
      Load more ({filteredItems.length - displayedItems.length} remaining)
    </Button>
  </div>
)}

<div className="flex justify-center">
  <span className={linearTokens.text.body.small}>
    Showing {displayedItems.length} of {totalFilteredCount} items
  </span>
</div>
```

---

## 🎯 Entity-Specific Configurations

### Proposals List

**Filters:**
1. Time: Last 7/30/90 days, All time
2. Status: Draft, Submitted, Pending, Approved, Rejected, Hold
3. Category: Budgeted, Unbudgeted
4. User: Requested By (unique requesters)

**Columns:**
- Proposal (name + proposal_no)
- Amount (with currency)
- Status (badge)
- Requested By
- Submitted (relative time)

---

### Approvals List

**Filters:**
1. Time: Last 7/30/90 days, All time
2. Status: Pending, Approved, Rejected, Hold
3. Category: Budgeted, Unbudgeted
4. User: Requested By

**Columns:**
- Proposal (name + proposal_no)
- Amount
- Status (badge)
- Requested By
- Submitted (relative time)

---

### Projects List

**Filters:**
1. Time: Last 7/30/90 days, All time
2. Status: Planning, In Progress, Completed, On Hold
3. Type: CapEx, OpEx, Maintenance
4. Department: (unique departments)

**Columns:**
- Project (name + code)
- Budget
- Status (badge)
- Type
- Department

---

### AOP Upload List

**Filters:**
1. Time: Last 7/30/90 days, All time
2. Status: Processing, Success, Partial, Failed
3. Type: CSV, Excel
4. User: Uploaded By

**Columns:**
- Filename
- Status (badge)
- Projects (created/updated)
- Uploaded By
- Upload Time

---

## 🚀 Implementation Order

### Phase 1: CapEx Module (Week 1)
1. ✅ Audit Trail (DONE - reference)
2. Proposals List
3. Approvals List
4. Projects List
5. AOP Upload List

### Phase 2: Account Module (Week 2)
6. Workspaces List
7. Roles List

### Phase 3: Knowledge (Optional)
8. Documents List (if needed)

---

## 📝 Checklist for Each List Page

- [ ] Remove DataTable component
- [ ] Remove pagination (currentPage, totalPages)
- [ ] Add infinite scroll (itemsToShow)
- [ ] Fetch 500 items upfront
- [ ] Add client-side filtering
- [ ] Add top filter bar (3-4 filters)
- [ ] Custom table with fixed widths
- [ ] Load More button
- [ ] Display count summary
- [ ] Remove sidebar (if any)
- [ ] Use linearTokens throughout
- [ ] Test filtering combinations
- [ ] Test Load More
- [ ] Ensure no linter errors

---

## 🎯 Benefits of This Standard

✅ **Consistency**: All list pages work the same
✅ **Performance**: Instant filtering (no API calls)
✅ **UX**: Simple, familiar pattern
✅ **Linear-Style**: Matches Linear's actual patterns
✅ **Maintainable**: One pattern to understand
✅ **Scalable**: Works for 100-1000 items

---

## 📊 Visual Standard

```
┌────────────────────────────────────────────────────────────┐
│ X of Y items • N filters  [Time▼][Status▼][Type▼][Clear]  │
├────────────────────────────────────────────────────────────┤
│ Column 1      │Column 2│Column 3  │Column 4 │Column 5     │
├───────────────┼────────┼──────────┼─────────┼─────────────┤
│ Item 1        │...     │...       │...      │...          │
│ Item 2        │...     │...       │...      │...          │
│ ... (50 rows)                                              │
├────────────────────────────────────────────────────────────┤
│              [Load more (X remaining)]                     │
├────────────────────────────────────────────────────────────┤
│              Showing X of Y items                          │
└────────────────────────────────────────────────────────────┘
```

---

*Let's make the entire application consistent with Linear-style!* 🚀

