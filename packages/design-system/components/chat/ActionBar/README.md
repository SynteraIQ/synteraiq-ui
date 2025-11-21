# ActionBar

A flexible action button bar for displaying multiple action buttons.

## Usage

```tsx
import { ActionBar } from '@synteraiq/design-system'
import { FileUp, Clipboard, Globe } from 'lucide-react'

const actions = [
  {
    id: 'upload',
    label: 'Upload Files',
    icon: <FileUp size={18} />,
    onClick: () => console.log('Upload clicked')
  },
  {
    id: 'paste',
    label: 'Paste',
    icon: <Clipboard size={18} />,
  }
]

function MyComponent() {
  return (
    <ActionBar 
      actions={actions}
      onActionClick={(id) => console.log('Action:', id)}
    />
  )
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `actions` | `ActionConfig[]` | required | Array of action configurations |
| `onActionClick` | `(id: string) => void` | - | Global click handler |
| `className` | `string` | - | Additional CSS class |

## ActionConfig

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `id` | `string` | ✅ | Unique action identifier |
| `label` | `string` | ✅ | Button label text |
| `icon` | `ReactNode` | ✅ | Icon component |
| `onClick` | `() => void` | - | Individual click handler |
| `disabled` | `boolean` | - | Disable the button |

## Features

- ✅ Flexible action configuration
- ✅ Individual or global click handlers
- ✅ Hover effects with lift animation
- ✅ Disabled state support
- ✅ Responsive wrapping
- ✅ Custom icons support

## Click Handling

You can handle clicks in two ways:

### 1. Individual onClick per action
```tsx
const actions = [
  {
    id: 'upload',
    label: 'Upload',
    icon: <FileUp />,
    onClick: () => handleUpload()  // Individual handler
  }
]
```

### 2. Global onActionClick handler
```tsx
<ActionBar 
  actions={actions}
  onActionClick={(id) => {
    if (id === 'upload') handleUpload()
    if (id === 'paste') handlePaste()
  }}
/>
```

Both handlers will fire if both are provided.

## Examples

See [Storybook](https://storybook.synteraiq.com) for interactive examples.


