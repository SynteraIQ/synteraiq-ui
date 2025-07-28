# SynterAIQ Design System

A comprehensive design system built for the SynterAIQ platform, providing consistent components, design tokens, and patterns across all applications.

## 🎯 Overview

The SynterAIQ Design System ensures consistency, accessibility, and maintainability across the entire platform. It includes:

- **Design Tokens**: Centralized values for colors, typography, spacing, and more
- **Components**: Reusable React components with consistent styling
- **Guidelines**: Best practices for UX/UI implementation
- **TypeScript Support**: Full type safety and IntelliSense

## 📦 Installation

```bash
npm install @synteraiq/design-system
```

## 🚀 Quick Start

```tsx
import { Button, Card, Input, designTokens } from '@synteraiq/design-system';

function MyComponent() {
  return (
    <Card variant="elevated" padding="lg">
      <CardHeader>
        <CardTitle>Welcome to SynterAIQ</CardTitle>
        <CardDescription>Start building amazing experiences</CardDescription>
      </CardHeader>
      <CardContent>
        <Input 
          label="Email" 
          placeholder="Enter your email"
          type="email"
        />
      </CardContent>
      <CardFooter>
        <Button variant="default" size="lg">
          Get Started
        </Button>
      </CardFooter>
    </Card>
  );
}
```

## 🎨 Design Tokens

### Colors

The color system includes semantic colors for consistent theming:

```tsx
import { colors } from '@synteraiq/design-system';

// Primary brand colors
colors.primary[500] // Main brand color
colors.primary[600] // Darker variant

// Semantic colors
colors.semantic.success // Green for success states
colors.semantic.error   // Red for error states
colors.semantic.warning // Yellow for warning states
```

### Typography

Consistent typography scale based on Inter font family:

```tsx
import { typography } from '@synteraiq/design-system';

// Font sizes
typography.fontSize.sm   // 14px
typography.fontSize.base // 16px
typography.fontSize.lg   // 18px

// Font weights
typography.fontWeight.medium   // 500
typography.fontWeight.semibold // 600
```

### Spacing

4px-based spacing system:

```tsx
import { spacing } from '@synteraiq/design-system';

spacing[4]  // 1rem (16px)
spacing[8]  // 2rem (32px)
spacing[12] // 3rem (48px)
```

## 🧩 Components

### Button

Versatile button component with multiple variants and sizes:

```tsx
<Button variant="default" size="lg">
  Primary Action
</Button>

<Button variant="outline" startIcon={<Icon />}>
  Secondary Action
</Button>

<Button variant="ghost" loading>
  Loading...
</Button>
```

**Props:**
- `variant`: `default` | `destructive` | `outline` | `secondary` | `ghost` | `link`
- `size`: `sm` | `default` | `lg` | `icon`
- `loading`: boolean - Shows loading spinner
- `startIcon` / `endIcon`: React.ReactNode - Icons before/after text
- `asChild`: boolean - Render as child component (for Next.js Link, etc.)

### Input

Enhanced input component with validation and icon support:

```tsx
<Input 
  label="Search"
  placeholder="Type to search..."
  startIcon={<SearchIcon />}
  helperText="Enter at least 3 characters"
/>

<Input 
  error
  helperText="This field is required"
  aria-invalid
/>
```

**Props:**
- `size`: `sm` | `default` | `lg`
- `variant`: `default` | `filled` | `ghost`
- `startIcon` / `endIcon`: React.ReactNode
- `label`: string - Input label
- `helperText`: string - Helper or error message
- `error`: boolean - Error state styling

### Card

Flexible card component for content organization:

```tsx
<Card variant="elevated" padding="lg">
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Optional description</CardDescription>
    <CardAction>
      <Button variant="ghost" size="icon">
        <MoreIcon />
      </Button>
    </CardAction>
  </CardHeader>
  <CardContent>
    Your content here
  </CardContent>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

**Props:**
- `variant`: `default` | `outlined` | `elevated` | `interactive`
- `padding`: `none` | `sm` | `default` | `lg`

## 📱 Responsive Design

All components are built mobile-first with responsive breakpoints:

```tsx
import { breakpoints } from '@synteraiq/design-system';

breakpoints.sm  // 640px
breakpoints.md  // 768px
breakpoints.lg  // 1024px
breakpoints.xl  // 1280px
```

## ♿ Accessibility

Components follow WCAG 2.1 AA guidelines:

- **Keyboard Navigation**: All interactive elements are keyboard accessible
- **Screen Readers**: Proper ARIA labels and descriptions
- **Focus Management**: Visible focus indicators and logical tab order
- **Color Contrast**: Meets minimum contrast ratios
- **Error States**: Clear error messaging with proper associations

## 🎨 Theming

The design system supports light and dark themes through CSS custom properties:

```css
:root {
  --primary: 217 91% 60%;
  --background: 0 0% 100%;
  --foreground: 0 0% 20%;
}

.dark {
  --background: 0 0% 9%;
  --foreground: 0 0% 90%;
}
```

## 🔧 Customization

### Extending Components

Components can be extended using the `cn` utility and variant props:

```tsx
import { Button, cn } from '@synteraiq/design-system';

function CustomButton({ className, ...props }) {
  return (
    <Button 
      className={cn("custom-styles", className)}
      {...props}
    />
  );
}
```

### Custom Variants

Add new variants using `class-variance-authority`:

```tsx
import { cva } from 'class-variance-authority';
import { buttonVariants } from '@synteraiq/design-system';

const customButtonVariants = cva(buttonVariants, {
  variants: {
    variant: {
      brand: "bg-gradient-to-r from-blue-500 to-purple-600"
    }
  }
});
```

## 📋 Best Practices

### Component Usage

1. **Use semantic variants**: Choose variants that convey meaning (`destructive` for delete actions)
2. **Consistent sizing**: Stick to predefined size variants
3. **Proper labeling**: Always provide labels for form inputs
4. **Error handling**: Use error states with helpful messages

### Layout Patterns

1. **Card-based layouts**: Use cards to group related content
2. **Consistent spacing**: Use design token spacing values
3. **Grid systems**: Leverage CSS Grid and Flexbox for layouts
4. **Mobile-first**: Design for mobile, enhance for larger screens

### Performance

1. **Tree shaking**: Import only what you need
2. **Bundle optimization**: Components are optimized for minimal bundle size
3. **CSS-in-JS**: Styles are co-located and optimized

## 🐛 Troubleshooting

### Common Issues

**Styles not applying:**
- Ensure Tailwind CSS is configured properly
- Check that design system styles are imported after Tailwind base styles

**TypeScript errors:**
- Verify `@synteraiq/design-system` is in dependencies
- Check TypeScript configuration includes the design system types

**Dark theme not working:**
- Ensure `.dark` class is applied to a parent element
- Verify CSS custom properties are defined for dark theme

## 🚀 Migration Guide

### From existing UI components

1. Replace existing button imports:
```tsx
// Before
import { Button } from '@ui/button';

// After  
import { Button } from '@synteraiq/design-system';
```

2. Update variant names:
```tsx
// Before
<Button variant="primary">

// After
<Button variant="default">
```

3. Use new prop names:
```tsx
// Before
<Button leftIcon={<Icon />}>

// After
<Button startIcon={<Icon />}>
```

## 🤝 Contributing

When contributing to the design system:

1. **Follow naming conventions**: Use semantic naming for variants and props
2. **Add TypeScript types**: Ensure full type coverage
3. **Write documentation**: Update README and add JSDoc comments
4. **Test accessibility**: Verify WCAG compliance
5. **Add examples**: Provide usage examples for new components

## 📝 Changelog

### v1.0.0
- Initial release with Button, Input, and Card components
- Complete design token system
- TypeScript support
- Accessibility compliance
- Light/dark theme support

---

Built with ❤️ by the SynterAIQ Team