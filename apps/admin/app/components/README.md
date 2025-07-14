# Components Documentation

## ThemeSwitcher

A reusable theme switcher component that supports both floating and inline variants.

### Usage

```tsx
import { ThemeSwitcher } from "../components/ThemeSwitcher";

// Floating variant (for auth pages)
<ThemeSwitcher variant="floating" />

// Inline variant (for forms, sidebars, etc.)
<ThemeSwitcher variant="inline" />
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `"floating" \| "inline"` | `"floating"` | The display variant of the theme switcher |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the theme switcher |

### Variants

#### Floating Variant
- Positioned as a floating button in the top-right corner
- Used on authentication pages (signin, register, reset password)
- Provides easy access without cluttering the main UI

#### Inline Variant
- Renders as an inline component within the layout
- Used in forms, sidebars, or other UI components
- Integrates seamlessly with surrounding content

### Implementation Details

The theme switcher uses `next-themes` for theme management and provides three theme options:
- **System**: Follows the user's system preference
- **Light**: Forces light theme
- **Dark**: Forces dark theme

### Current Usage

- **Auth Pages**: Floating variant on signin, register, and reset password pages
- **Dashboard**: Theme switcher is available in the TopBar user dropdown menu
- **Other Pages**: Can be added as needed using either variant

### Styling

The component automatically adapts to the current theme using CSS variables:
- Uses `bg-background` for backgrounds
- Uses `text-foreground` for text
- Uses `border-border` for borders
- Includes hover and focus states with proper contrast

### Accessibility

- Proper ARIA labels for screen readers
- Keyboard navigation support
- High contrast ratios for all themes
- Smooth transitions between themes 