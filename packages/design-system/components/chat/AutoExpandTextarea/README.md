# AutoExpandTextarea

A textarea component that automatically expands its height based on content.

## Usage

```tsx
import { AutoExpandTextarea } from '@synteraiq/design-system'

function MyComponent() {
  const [value, setValue] = useState('')
  
  return (
    <AutoExpandTextarea
      value={value}
      onChange={setValue}
      placeholder="Type something..."
      minHeight={40}
      maxHeight={200}
    />
  )
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `string` | required | Current textarea value |
| `onChange` | `(value: string) => void` | required | Change handler |
| `onKeyDown` | `(e: KeyboardEvent) => void` | - | Key press handler |
| `placeholder` | `string` | `'Type a message...'` | Placeholder text |
| `disabled` | `boolean` | `false` | Disable input |
| `minHeight` | `number` | `24` | Minimum height in pixels |
| `maxHeight` | `number` | `200` | Maximum height (scrolls after) |
| `className` | `string` | - | Additional CSS class |

## Features

- ✅ Auto-expands as content grows
- ✅ Smooth height transitions
- ✅ Scrolls when max height reached
- ✅ Shrinks when content deleted
- ✅ Configurable min/max heights
- ✅ Keyboard accessible

## Hook Usage

You can also use the `useAutoExpand` hook directly:

```tsx
import { useAutoExpand } from '@synteraiq/design-system'

function MyCustomTextarea() {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [value, setValue] = useState('')
  
  useAutoExpand(textareaRef, {
    value,
    minHeight: 40,
    maxHeight: 200
  })
  
  return <textarea ref={textareaRef} value={value} onChange={e => setValue(e.target.value)} />
}
```

## Examples

See [Storybook](https://storybook.synteraiq.com) for interactive examples.


