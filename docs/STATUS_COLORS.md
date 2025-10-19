# Status Color System

## 🌈 Overview

The SynteraIQ platform uses a consistent color system for all workflow statuses across Proposals, Approvals, Projects, and other features.

## 🎨 Status Color Palette

### ✅ Approved (Green)

**Use for:** Approved proposals, completed workflows, successful states

```typescript
const approvedStyle = getStatusStyle('approved');
```

**Colors:**
- Background: `bg-emerald-50` (light) / `bg-emerald-950/30` (dark)
- Text: `text-emerald-700` (light) / `text-emerald-400` (dark)
- Border: `border-emerald-200` (light) / `border-emerald-800` (dark)
- Icon: `text-emerald-600` (light) / `text-emerald-400` (dark)
- Gradient: `bg-gradient-to-br from-emerald-50 to-green-50`

**Example:**
```tsx
<div className={`${approvedStyle.bg} ${approvedStyle.text} ${approvedStyle.border} p-3 rounded-lg border`}>
  <CheckCircle className={approvedStyle.icon} />
  <span>Approved</span>
</div>
```

---

### ❌ Rejected (Red)

**Use for:** Rejected proposals, failed workflows, error states

```typescript
const rejectedStyle = getStatusStyle('rejected');
```

**Colors:**
- Background: `bg-red-50` / `bg-red-950/30`
- Text: `text-red-700` / `text-red-400`
- Border: `border-red-200` / `border-red-800`
- Icon: `text-red-600` / `text-red-400`
- Gradient: `bg-gradient-to-br from-red-50 to-rose-50`

---

### ⏳ Pending (Blue)

**Use for:** Pending approvals, submitted proposals, awaiting review

```typescript
const pendingStyle = getStatusStyle('pending');
```

**Colors:**
- Background: `bg-blue-50` / `bg-blue-950/30`
- Text: `text-blue-700` / `text-blue-400`
- Border: `border-blue-200` / `border-blue-800`
- Icon: `text-blue-600` / `text-blue-400`
- Gradient: `bg-gradient-to-br from-blue-50 to-indigo-50`

**With Pulse Animation:**
```tsx
<div className={`${pendingStyle.gradient} p-3 rounded-lg`}>
  <Clock className={pendingStyle.icon} />
  <span className={pendingStyle.text}>Pending</span>
  <span className={playbookTokens.badges.pulseBlue} />
</div>
```

---

### ⏸️ Hold (Amber/Orange)

**Use for:** On hold proposals, paused workflows

```typescript
const holdStyle = getStatusStyle('hold');
```

**Colors:**
- Background: `bg-amber-50` / `bg-amber-950/30`
- Text: `text-amber-700` / `text-amber-400`
- Border: `border-amber-200` / `border-amber-800`
- Icon: `text-amber-600` / `text-amber-400`
- Gradient: `bg-gradient-to-br from-amber-50 to-orange-50`

---

### 📝 Draft (Gray/Slate)

**Use for:** Draft proposals, unpublished content

```typescript
const draftStyle = getStatusStyle('draft');
```

**Colors:**
- Background: `bg-slate-50` / `bg-slate-950/30`
- Text: `text-slate-700` / `text-slate-400`
- Border: `border-slate-200` / `border-slate-800`
- Icon: `text-slate-600` / `text-slate-400`
- Gradient: `bg-gradient-to-br from-slate-50 to-gray-50`

---

### 🔄 In Progress (Purple)

**Use for:** Work in progress, active workflows

```typescript
const progressStyle = getStatusStyle('in_progress');
```

**Colors:**
- Background: `bg-purple-50` / `bg-purple-950/30`
- Text: `text-purple-700` / `text-purple-400`
- Border: `border-purple-200` / `border-purple-800`
- Icon: `text-purple-600` / `text-purple-400`
- Gradient: `bg-gradient-to-br from-purple-50 to-violet-50`

---

## 🔧 Helper Function

The `getStatusStyle()` function automatically maps various status strings:

```typescript
import { getStatusStyle } from '@synteraiq/design-system';

// All these return the same green (approved) style:
getStatusStyle('approved')
getStatusStyle('APPROVED')
getStatusStyle('Approved')

// These return blue (pending):
getStatusStyle('pending')
getStatusStyle('pending_approval')
getStatusStyle('submitted')

// These return amber (hold):
getStatusStyle('hold')
getStatusStyle('on_hold')
getStatusStyle('onhold')

// These return purple (in progress):
getStatusStyle('in_progress')
getStatusStyle('work_in_progress')

// And so on...
```

## 📋 Status Badge Component

For quick status badges, use the built-in component:

```typescript
import { ProposalBadge } from '@/src/features/proposals/ui/ProposalBadge';

// Automatically styled with consistent colors
<ProposalBadge proposal={proposal} />
```

## 🎯 Complete Examples

### Example 1: Status Breakdown Section

```typescript
import { getStatusStyle, playbookTokens } from '@synteraiq/design-system';

const approvedStyle = getStatusStyle('approved');
const pendingStyle = getStatusStyle('pending');
const draftStyle = getStatusStyle('draft');

<div className={playbookTokens.grids.metrics}>
  {/* Approved */}
  <div className={`p-3 rounded-lg border ${approvedStyle.border} ${approvedStyle.gradient} hover:shadow-md transition-all`}>
    <div className="flex items-center gap-2 mb-2">
      <CheckCircle className={`h-4 w-4 ${approvedStyle.icon}`} />
      <p className={`text-xs font-medium ${approvedStyle.text}`}>Approved</p>
    </div>
    <p className={`text-2xl font-bold ${approvedStyle.text}`}>15</p>
  </div>

  {/* Pending */}
  <div className={`p-3 rounded-lg border ${pendingStyle.border} ${pendingStyle.gradient} hover:shadow-md transition-all`}>
    <div className="flex items-center gap-2 mb-2">
      <Clock className={`h-4 w-4 ${pendingStyle.icon}`} />
      <p className={`text-xs font-medium ${pendingStyle.text}`}>Pending</p>
      <span className={playbookTokens.badges.pulseBlue} />
    </div>
    <p className={`text-2xl font-bold ${pendingStyle.text}`}>5</p>
  </div>

  {/* Draft */}
  <div className={`p-3 rounded-lg border ${draftStyle.border} ${draftStyle.gradient} hover:shadow-md transition-all`}>
    <div className="flex items-center gap-2 mb-2">
      <FileText className={`h-4 w-4 ${draftStyle.icon}`} />
      <p className={`text-xs font-medium ${draftStyle.text}`}>Draft</p>
    </div>
    <p className={`text-2xl font-bold ${draftStyle.text}`}>4</p>
  </div>
</div>
```

### Example 2: Filter Chips with Status Colors

```typescript
const activeFilterStyle = getStatusStyle(activeFilter);

{activeFilter && (
  <Badge 
    className={`${activeFilterStyle.bg} ${activeFilterStyle.text} ${activeFilterStyle.border}`}
    onClick={() => clearFilter()}
  >
    {activeFilter}
    <X className="h-3 w-3 ml-1" />
  </Badge>
)}
```

### Example 3: Workflow Steps

```typescript
const stepStyle = step.status === 'completed' 
  ? getStatusStyle('approved')
  : step.status === 'current'
  ? getStatusStyle('pending')
  : getStatusStyle('draft');

<div className={`p-4 rounded-lg border ${stepStyle.border} ${stepStyle.gradient}`}>
  <Icon className={stepStyle.icon} />
  <span className={stepStyle.text}>{step.name}</span>
</div>
```

## 🎨 Customization

If you need a status not covered by the system, you can create custom styles:

```typescript
const customStyle = {
  bg: 'bg-teal-50 dark:bg-teal-950/30',
  text: 'text-teal-700 dark:text-teal-400',
  border: 'border-teal-200 dark:border-teal-800',
  icon: 'text-teal-600 dark:text-teal-400',
  gradient: 'bg-gradient-to-br from-teal-50 to-cyan-50',
};
```

## 🌙 Dark Mode

All status colors automatically support dark mode using Tailwind's `dark:` variant. No additional code needed!

## 📱 Accessibility

- High contrast ratios for text readability
- Color is never the only indicator (icons + text)
- Screen reader friendly
- Keyboard navigable

## 🔄 Consistency Across App

These status colors are used in:
- ✅ CapEx AI Insights dashboard
- ✅ Proposals list and insights
- ✅ Approvals list and insights
- ✅ Projects insights
- ✅ Account Landing page
- ✅ Workflow visualizations
- ✅ Filter chips
- ✅ Data tables

## 📊 Visual Reference

| Status | Light Mode | Dark Mode | Icon | Pulse |
|--------|-----------|-----------|------|-------|
| Approved | 🟢 Emerald | 🟢 Emerald | ✓ | No |
| Rejected | 🔴 Red | 🔴 Red | ✗ | No |
| Pending | 🔵 Blue | 🔵 Blue | ⏳ | Yes |
| Hold | 🟠 Amber | 🟠 Amber | ⏸️ | No |
| Draft | ⚪ Slate | ⚪ Slate | 📝 | No |
| In Progress | 🟣 Purple | 🟣 Purple | 🔄 | Optional |

## 💡 Pro Tips

1. **Always use gradients** - They make cards pop: `${style.gradient}`
2. **Add pulse to pending** - Draws attention: `${playbookTokens.badges.pulseBlue}`
3. **Use hover effects** - Already built into tokens
4. **Combine with icons** - Icons reinforce meaning beyond color
5. **Test in dark mode** - All colors support dark mode automatically

## 🎯 Quick Reference

```typescript
// Import
import { getStatusStyle, playbookTokens } from '@synteraiq/design-system';

// Get style
const style = getStatusStyle('approved');

// Use style
<div className={`${style.bg} ${style.text} ${style.border} ${style.gradient}`}>
  <Icon className={style.icon} />
  Status content
</div>
```

---

**For questions or additions to the color system, update `packages/design-system/tokens/playbook-tokens.ts`**

