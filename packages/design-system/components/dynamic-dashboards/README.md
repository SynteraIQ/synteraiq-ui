# Dynamic Dashboard System

A schema-driven component system for building dynamic UIs from JSON definitions. Components can be rendered from schemas delivered from the backend or AI layer without requiring front-end redeployment.

## Overview

The Dynamic Dashboard system consists of:

1. **Type System** - TypeScript definitions for schemas, props, and registry
2. **Component Registry** - Centralized mapping of component types to React components
3. **Dynamic Components** - Layout, Table, Card, and Chart components with schema-driven props
4. **Dynamic Renderer** - Interprets schemas and renders registered components
5. **Public API** - Clean exports for apps to consume

## Quick Start

### Basic Usage

```tsx
import { DynamicRenderer } from '@synteraiq/design-system';

const schema = {
  id: 'users_table',
  type: 'table',
  props: {
    columns: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'email', label: 'Email', type: 'text' },
    ],
    data: [
      { name: 'John Doe', email: 'john@example.com' },
      { name: 'Jane Smith', email: 'jane@example.com' },
    ],
    searchFields: ['name', 'email'],
  },
};

function MyComponent() {
  return <DynamicRenderer schema={schema} />;
}
```

### Nested Layouts

```tsx
const dashboardSchema = {
  id: 'dashboard',
  type: 'layout',
  props: {
    direction: 'row',
    gap: '4',
    className: 'grid grid-cols-12',
    children: [
      {
        id: 'left_table',
        type: 'table',
        layout: {
          colSpan: { xs: 12, md: 6 },
          className: 'bg-white p-4 rounded-lg',
        },
        props: {
          columns: [{ key: 'name', label: 'Name' }],
          data: [{ name: 'Item 1' }],
        },
      },
      {
        id: 'right_table',
        type: 'table',
        layout: {
          colSpan: { xs: 12, md: 6 },
          className: 'bg-white p-4 rounded-lg',
        },
        props: {
          columns: [{ key: 'status', label: 'Status' }],
          data: [{ status: 'Active' }],
        },
      },
    ],
  },
};
```

## Schema Structure

### Base Component Schema

Every component must conform to this structure:

```typescript
interface BaseComponentSchema {
  id: string;                     // Unique identifier
  type: string;                   // Component type (e.g., 'table', 'layout')
  layout?: LayoutConfig;          // Optional layout configuration
  props: Record<string, any>;     // Component-specific props
}
```

### Layout Configuration

Control component positioning and responsive behavior:

```typescript
interface LayoutConfig {
  colSpan?: {
    xs?: number;  // Mobile (default)
    sm?: number;  // Small tablets (640px+)
    md?: number;  // Tablets (768px+)
    lg?: number;  // Laptops (1024px+)
    xl?: number;  // Desktops (1280px+)
  };
  className?: string;  // Additional Tailwind classes
}
```

## Built-in Components

### Layout Component

Grid-based container for organizing child components.

**Type:** `layout`

**Props:**
```typescript
interface LayoutComponentProps {
  children?: BaseComponentSchema[];  // Child component schemas
  direction?: 'row' | 'column';      // Layout direction
  gap?: string;                      // Tailwind gap value (e.g., '4')
  className?: string;                // Additional CSS classes
}
```

**Example:**
```tsx
{
  id: 'my_layout',
  type: 'layout',
  props: {
    direction: 'row',
    gap: '4',
    children: [/* child schemas */]
  }
}
```

### Table Component

Schema-driven table with search and column types.

**Type:** `table`

**Props:**
```typescript
interface TableComponentProps {
  columns: TableColumn[];           // Column definitions
  data: Record<string, any>[];      // Table data
  searchFields?: string[];          // Fields to search
  searchPlaceholder?: string;       // Search input placeholder
  emptyMessage?: string;            // Empty state message
  itemName?: string;                // Item name for display
  className?: string;               // Additional CSS classes
}
```

**Column Types:**
- `text` - Plain text (default)
- `number` - Formatted number
- `date` - Formatted date
- `badge` - Badge component
- `custom` - Custom render function

**Example:**
```tsx
{
  id: 'users_table',
  type: 'table',
  props: {
    columns: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'count', label: 'Count', type: 'number' },
      { key: 'status', label: 'Status', type: 'badge' },
      { key: 'date', label: 'Date', type: 'date' },
    ],
    data: [...],
    searchFields: ['name', 'status'],
    itemName: 'users',
  }
}
```

### Card Component

Metric and insight cards for AI assistant summaries, KPIs, or alerting insights.

**Type:** `card`

**Props:**
```typescript
interface CardComponentProps {
  variant?: 'metric' | 'insight';
  title: string;
  description?: string;
  icon?: { type?: 'lucide' | 'playbook'; name: string; color?: string; backgroundColor?: string };
  metrics?: { label: string; value: string | number; valueColor?: string }[];
  value?: string | number;
  valueColor?: string;
  progress?: { percentage: number; color?: string; label?: string; trackColor?: string };
  borderColor?: string;
  className?: string;
  hoverable?: boolean;
  interactive?: boolean;
}
```

**Metric Card Example:**
```tsx
{
  id: 'assistant_capex',
  type: 'card',
  props: {
    variant: 'metric',
    title: 'AI CapEx Assistant',
    icon: {
      type: 'playbook',
      name: 'trending-up',
      color: '#2563eb',
      backgroundColor: 'rgba(37, 99, 235, 0.12)',
    },
    borderColor: 'rgba(37, 99, 235, 0.25)',
    metrics: [
      { label: 'Proposals', value: 12 },
      { label: 'Pending', value: 3, valueColor: '#d97706' },
    ],
  }
}
```

**Insight Card Example:**
```tsx
{
  id: 'budget_insight',
  type: 'card',
  props: {
    variant: 'insight',
    title: 'Budget Utilization',
    description: 'Q3 CapEx budget at 73% utilization',
    icon: {
      type: 'lucide',
      name: 'BarChart3',
      color: '#2563eb',
      backgroundColor: 'rgba(37, 99, 235, 0.12)',
    },
    progress: {
      percentage: 73,
      color: '#2563eb',
      label: '73%',
    },
  }
}
```

### Chart Component

Chart.js-powered visualizations for trends, breakdowns, and KPIs.

**Type:** `chart`

**Props:**
```typescript
interface ChartComponentProps {
  type: 'line' | 'bar' | 'doughnut' | 'pie' | 'radar' | 'polarArea';
  data: Record<string, unknown>;        // Chart.js data object
  options?: Record<string, unknown>;    // Chart.js options override
  height?: number;                      // Canvas height in pixels (default 280)
  width?: number;                       // Canvas width (defaults to 100%)
  title?: string;                       // Optional heading above chart
  description?: string;                 // Optional helper text under heading
  className?: string;                   // Additional container classes
}
```

**Example:**
```tsx
{
  id: 'line_chart_budget',
  type: 'chart',
  props: {
    type: 'line',
    title: 'Monthly Budget Utilization',
    height: 320,
    data: {
      labels: ['Apr', 'May', 'Jun', 'Jul'],
      datasets: [
        {
          label: 'Actual',
          data: [45, 52, 58, 63],
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.2)',
          fill: true,
        }
      ]
    },
    options: {
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  }
}
```

### Form Component

Composable forms that leverage dynamic fields and action buttons.

**Type:** `form`

**Props:**
```typescript
interface FormComponentProps {
  schema: DynamicFormSchema;                  // Field definitions (mirrors DynamicFieldSchema)
  initialValues?: Record<string, unknown>;    // Optional starting values per field
  actions?: DynamicFormAction[];              // Named actions (submit/reset)
  className?: string;                         // Container classes
  successMessage?: string;                    // Default toast for submit success
  resetMessage?: string;                      // Default toast for resets
}

interface DynamicFormAction {
  name: string;
  type: 'submit' | 'reset';
  meta?: {
    url: string;                              // API endpoint for submit actions
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    dataFormat: 'json' | 'form-data';         // Determines request body handling
    headers?: Record<string, string>;         // Optional additional headers
  };
}
```

> **Note:** Submit actions must supply `url`, `method`, and `dataFormat` in `meta`. Requests are executed automatically when the button is clicked and validation passes.

**Example:**
```tsx
{
  id: 'project_form',
  type: 'form',
  props: {
    schema: {
      fields: {
        name: {
          type: 'string',
          required: true,
          label: 'Project Name',
          ui: { placeholder: 'North Plant Automation' }
        },
        budget: {
          type: 'number',
          required: true,
          label: 'Budget (₹)',
          validation: { min: 0 }
        }
      }
    },
    actions: [
      {
        name: 'submit',
        type: 'submit',
        meta: {
          url: '/api/projects',
          method: 'POST',
          dataFormat: 'json'
        }
      },
      { name: 'reset', type: 'reset' }
    ]
  }
}
```

### Form Field Component

Registers an individual input inside a dynamic form.

**Type:** `form-field`

**Props:**
```typescript
interface FormFieldComponentProps {
  name: string;                // Field key
  field: DynamicFieldSchema;   // Field schema
  initialValue?: unknown;
  className?: string;
}
```

### Form Button Component

Triggers a named form action (submit/reset).

**Type:** `form-button`

**Props:**
```typescript
interface FormButtonComponentProps {
  actionName: string;          // Matches action.name from the form
  label?: string;
  description?: string;
  variant?: string;            // Button styling variant
  size?: string;               // Button size
  className?: string;
}
```

## Component Registry

### Using the Registry

The registry is automatically initialized with built-in components (`layout`, `table`, `card`, `chart`).

```typescript
import { componentRegistry } from '@synteraiq/design-system';

// Check if a component is registered
if (componentRegistry.has('table')) {
  console.log('Table component is registered');
}

// Get all registered types
const types = componentRegistry.getTypes();
console.log('Available types:', types);
```

### Registering Custom Components

You can register your own components:

```typescript
import { componentRegistry } from '@synteraiq/design-system';

// Create your custom component
function MyCustomComponent({ title, content }) {
  return (
    <div>
      <h3>{title}</h3>
      <p>{content}</p>
    </div>
  );
}

// Register it
componentRegistry.register('custom', {
  component: MyCustomComponent,
});

// Use it in schemas
const schema = {
  id: 'my_custom',
  type: 'custom',
  props: {
    title: 'Hello',
    content: 'World',
  },
};
```

## Demo

A comprehensive demo is available at `/demo/dynamic` showing:

1. **Simple Table** - Basic table with search
2. **Nested Layouts** - Responsive grid layouts
3. **Complex Dashboard** - Multi-section dashboards
4. **Schema View** - JSON schema inspection

Run the admin app and navigate to `/demo/dynamic` to see it in action.

## Architecture

### File Structure

```
dynamic-dashboards/
├── index.ts                    # Public API
├── types/
│   ├── schema.types.ts        # Base schema types
│   ├── component-props.types.ts  # Component prop types
│   └── registry.types.ts      # Registry types
├── registry/
│   ├── registry.ts            # Registry implementation
│   └── component-map.ts       # Default component mappings
├── components/
│   ├── DynamicLayout/         # Layout component
│   └── DynamicTable/          # Table component
└── renderer/
    ├── DynamicRenderer.tsx    # Main renderer
    └── utils.ts               # Utility functions
```

### Design Decisions

1. **Centralized Registry** - Single source of truth for component mappings
2. **TypeScript First** - Type safety without runtime validation overhead
3. **Recursive Rendering** - Layouts can contain layouts for complex structures
4. **Tailwind Layout** - Responsive grid system with colSpan configuration

## Future Enhancements

- Zod schema validation for runtime type checking
- More built-in components (Form, Chart, Card, etc.)
- Per-app registry extension mechanism
- Backend schema storage and versioning
- AI-generated schemas

## Related

- Similar to WorkflowBuilder's schema-driven approach
- Follows design-system patterns and conventions
- Integrates with existing LinearTable component

