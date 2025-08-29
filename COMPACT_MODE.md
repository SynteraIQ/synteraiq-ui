# Compact Mode - UI Optimization for 14" Screens

## Overview
Compact Mode is a responsive design system that automatically optimizes the UI for smaller screens, particularly 14" laptops. It reduces spacing, padding, and font sizes while maintaining readability and usability.

## Quick Start

### 1. Wrap your app with CompactModeProvider

```tsx
// In your root layout or _app.tsx
import { CompactModeProvider } from '@synteraiq/design-system';

export default function RootLayout({ children }) {
  return (
    <CompactModeProvider autoDetect={true}>
      {children}
    </CompactModeProvider>
  );
}
```

### 2. Use compact mode in components

```tsx
import { useCompactMode } from '@synteraiq/design-system';

function MyComponent() {
  const { isCompact } = useCompactMode();
  
  return (
    <div className={isCompact ? 'p-3 space-y-3' : 'p-6 space-y-6'}>
      {/* Component content */}
    </div>
  );
}
```

## Auto-Detection Logic

Compact mode automatically activates when:
- Screen width < 1920px
- High DPI screens < 2560px 
- Screen width ≤ 1536px (typical 14" laptop)

## Component Guidelines

### MetricCard
```tsx
<MetricCard
  title="Total Budget"
  value={100}
  size={isCompact ? "compact" : "default"}
/>
```

### DataTable
```tsx
<DataTable
  data={data}
  columns={columns}
  compact={isCompact}
/>
```

### Spacing Classes

| Normal | Compact | Usage |
|--------|---------|-------|
| p-6 | p-3 | Container padding |
| p-4 | p-2.5 | Card padding |
| space-y-6 | space-y-3 | Section spacing |
| gap-4 | gap-2 | Grid gaps |
| text-sm | text-xs | Body text |
| text-2xl | text-lg | Display text |

## Configuration

Use the centralized configuration in `compact-settings.ts`:

```tsx
import { getComponentSettings } from '@/src/config/compact-settings';

function MyCard() {
  const { isCompact } = useCompactMode();
  const settings = getComponentSettings('card', isCompact);
  
  return (
    <div className={`${settings.padding} ${settings.spacing}`}>
      {/* Card content */}
    </div>
  );
}
```

## CSS Classes

### Global Compact Classes
- `.compact-mode` - Applied to body when compact mode is active
- `.compact-padding` - Responsive padding
- `.compact-text` - Responsive text sizing
- `.compact-spacing` - Responsive spacing

### Component-Specific Classes
- `.compact-card` - Card component optimization
- `.compact-button` - Button sizing
- `.compact-table` - Table density
- `.compact-input` - Form input sizing

## Best Practices

1. **Always provide both modes**: Design for both normal and compact modes
2. **Test on multiple screens**: Verify on 14", 15", and larger displays
3. **Maintain hierarchy**: Preserve visual hierarchy even in compact mode
4. **Minimum sizes**: Don't go below 10px for text, 40px for touch targets
5. **Use configuration**: Leverage the centralized settings for consistency

## Manual Override

Users can manually toggle compact mode:

```tsx
function SettingsPanel() {
  const { isCompact, setCompactMode, autoDetect, setAutoDetect } = useCompactMode();
  
  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={autoDetect}
          onChange={(e) => setAutoDetect(e.target.checked)}
        />
        Auto-detect screen size
      </label>
      
      {!autoDetect && (
        <label>
          <input
            type="checkbox"
            checked={isCompact}
            onChange={(e) => setCompactMode(e.target.checked)}
          />
          Enable compact mode
        </label>
      )}
    </div>
  );
}
```

## Migration Guide

To migrate existing components:

1. Import useCompactMode hook
2. Get isCompact state
3. Apply conditional classes based on compact mode
4. Test on different screen sizes

### Before:
```tsx
<div className="p-6 space-y-6">
  <h1 className="text-2xl">Title</h1>
</div>
```

### After:
```tsx
const { isCompact } = useCompactMode();

<div className={isCompact ? "p-3 space-y-3" : "p-6 space-y-6"}>
  <h1 className={isCompact ? "text-lg" : "text-2xl"}>Title</h1>
</div>
```

## Performance Considerations

- Compact mode detection runs only on mount and resize
- CSS classes are preferred over inline styles
- Use the provider at the root level to avoid multiple instances
- Leverage CSS variables for dynamic spacing when possible

## Accessibility

Compact mode maintains WCAG compliance:
- Minimum font size: 10px for supporting text
- Touch targets: Minimum 40px
- Color contrast: Unchanged from normal mode
- Focus indicators: Preserved and visible

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Troubleshooting

**Compact mode not activating:**
- Check if CompactModeProvider is at root level
- Verify autoDetect is enabled
- Check browser console for errors

**Layout issues in compact mode:**
- Ensure using consistent spacing units
- Check for hardcoded padding/margins
- Verify responsive breakpoints

**Text too small:**
- Minimum font size should be 10px
- Use appropriate text hierarchy
- Consider line height adjustments