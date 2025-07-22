# UI Kit Package

A shared component library for the Beezops UI platform, providing consistent design components across all applications.

## 🎨 Components

### Core Components

- `Button` - Primary action components with variants
- `Card` - Content containers and layouts
- `Input` - Form inputs with validation
- `Select` - Dropdown selections
- `Badge` - Status indicators and labels
- `Modal` - Overlay dialogs and forms
- `Table` - Data display and management
- `Chart` - Data visualization components

### Utilities

- `cn()` - Class name merging utility
- `formatCurrency()` - Currency formatting
- `formatDate()` - Date formatting
- `formatDateTime()` - DateTime formatting

## 🚀 Usage

### Installation

The UI Kit is automatically available in all apps through workspace dependencies.

### Import Components

```tsx
import { Button, Card, Input } from "ui-kit";

export function MyComponent() {
  return (
    <Card>
      <Input placeholder="Enter text..." />
      <Button>Click me</Button>
    </Card>
  );
}
```

### Import Utilities

```tsx
import { cn, formatCurrency } from "ui-kit";

const className = cn("base-class", condition && "conditional-class");
const price = formatCurrency(1234.56); // "$1,234.56"
```

## 🎯 Design System

### Colors

- Primary, Secondary, Accent colors
- Semantic colors (Success, Warning, Error)
- Neutral colors (Background, Foreground, Muted)

### Typography

- Consistent font sizes and weights
- Responsive text scaling
- Proper line heights and spacing

### Spacing

- Consistent spacing scale
- Responsive padding and margins
- Component-specific spacing

## 🔧 Development

### Adding New Components

1. Create component file in `components/`
2. Export from `index.ts`
3. Add TypeScript types
4. Include in storybook (if applicable)

### Styling Guidelines

- Use Tailwind CSS classes
- Follow design system tokens
- Ensure responsive design
- Maintain accessibility standards

## 📦 Build

The UI Kit is built as part of the monorepo build process:

```bash
# Build all packages including UI Kit
npm run build

# Build UI Kit only
cd packages/ui-kit
npm run build
```
