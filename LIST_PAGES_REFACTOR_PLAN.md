# List Pages Refactor Plan - Linear-Style Infinite Scroll

## 🎯 Goal
Make ALL list pages consistent with Linear-style infinite scroll pattern (based on Audit UI).

---

## 📋 Pages to Refactor (Priority Order)

### ✅ Complete
1. **Audit Trail** - Reference implementation

### 🔄 To Do (Priority Order)
2. **Proposals List** - Uses DataTable + Context (complex)
3. **Approvals List** - Uses DataTable + Context (complex)
4. **Projects List** - Uses DataTable
5. **AOP Upload List** - Uses DataTable
6. **Workspaces List** - Uses DataTable
7. **Roles List** - Uses DataTable

---

## 🎨 Standard Pattern (Copy from Audit)

### Key Components:
1. Fetch 500 items upfront
2. Client-side filtering (4 filters max)
3. Infinite scroll (itemsToShow state)
4. Custom table (not DataTable)
5. Load More button
6. Top filter bar
7. No sidebar (unless entity-specific insights)

---

## 📝 Refactor Steps (Per Page)

### Step 1: Update Data Fetching
```tsx
// Before:
const { data, currentPage, totalPages, pageSize, onPageChange } = useContext();

// After:
const { data: response, isLoading } = useFetchProposals({ limit: 500, offset: 0 });
const allProposals = response?.proposals || [];
```

### Step 2: Add Filter State
```tsx
const [itemsToShow, setItemsToShow] = useState(50);
const [timeFilter, setTimeFilter] = useState('30');
const [statusFilter, setStatusFilter] = useState<string | null>(null);
const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
```

### Step 3: Add Filtering Logic
```tsx
const filteredProposals = useMemo(() => {
  let filtered = allProposals;
  // Apply time, status, category filters
  return filtered;
}, [allProposals, timeFilter, statusFilter, categoryFilter]);

const displayedProposals = useMemo(() => {
  return filteredProposals.slice(0, itemsToShow);
}, [filteredProposals, itemsToShow]);
```

### Step 4: Replace DataTable with Custom Table
```tsx
<table className="w-full">
  <thead>
    <tr>
      <th style={{width: 'XXpx'}}>Column</th>
    </tr>
  </thead>
  <tbody>
    {displayedProposals.map(item => (
      <tr key={item.id} onClick={() => onSelect(item)}>
        <td className="px-4 py-3">{/* content */}</td>
      </tr>
    ))}
  </tbody>
</table>
```

### Step 5: Add Top Filter Bar
```tsx
<div className="flex items-center justify-between gap-3">
  <div>Info + count</div>
  <div>
    <select>Time</select>
    <select>Status</select>
    <select>Category</select>
    <Button>Clear</Button>
  </div>
</div>
```

### Step 6: Add Load More
```tsx
{hasMore && (
  <Button onClick={() => setItemsToShow(prev => prev + 50)}>
    Load more ({remaining} remaining)
  </Button>
)}
```

---

## 🔧 Implementation Strategy

### Option A: Sequential (Safer)
- Do one page at a time
- Test thoroughly
- Commit each page separately
- Estimated: 2-3 hours per page

### Option B: Batch (Faster)
- Do all CapEx pages together
- Test as a group
- One commit per module
- Estimated: 4-5 hours total

### Option C: Pattern First (Recommended)
- Create reusable hook: `useInfiniteList`
- Create reusable component: `InfiniteTable`
- Apply to all pages
- Estimated: 6 hours (2 for pattern, 4 for application)

---

## 💡 Recommendation

**Start with Option A (Sequential):**
1. Refactor Proposals List (most complex)
2. Use it as template for others
3. Refactor Approvals List (similar to Proposals)
4. Refactor Projects List (simpler)
5. Refactor AOP Upload List (simplest)

This way we:
- Validate the pattern works
- Catch issues early
- Build confidence
- Create clear reference

---

## 🚀 Let's Start!

**Next: Refactor Proposals List**

Current state:
- Uses DataTable ❌
- Uses pagination (currentPage, totalPages) ❌
- Uses Context for state management ✅ (keep this)
- Has local filtering ✅ (good!)

Target state:
- Custom table ✅
- Infinite scroll ✅
- Enhanced filters (Time + Status + Category + User) ✅
- Load More button ✅
- Consistent with Audit ✅

Estimated time: 30-45 minutes

