# ChatInput

A complete, production-ready chat input component that combines all the essential chat features into one cohesive interface.

## Features

- ✨ **Auto-expanding textarea** - Grows with content
- 🏷️ **@ Mentions system** - Tag files, documents, models, agents
- 🤖 **Model selector** - Choose AI models with dropdown
- ⚡ **Improve toggle** - Enable/disable content improvement
- 📎 **Attachment support** - Add files to conversations
- 🎯 **Action buttons** - Quick actions below input
- ⌨️ **Keyboard shortcuts** - Cmd/Ctrl+Enter to submit
- 🎨 **Geist-inspired styling** - Beautiful, modern design
- ♿ **Accessible** - Proper ARIA labels and keyboard navigation

## Usage

### Basic Example

```tsx
import { ChatInput } from '@synteraiq/design-system'

function MyChat() {
  const [value, setValue] = useState('')
  
  return (
    <ChatInput
      value={value}
      onChange={setValue}
      onSubmit={() => console.log('Send:', value)}
    />
  )
}
```

### With Model Selection

```tsx
const models = [
  { id: 'auto', label: 'Auto Select', description: 'Best model for the task' },
  { id: 'gpt4', label: 'GPT-4', description: 'Most capable' },
  { id: 'gpt3.5', label: 'GPT-3.5 Turbo', description: 'Fast and efficient' },
]

function MyChat() {
  const [value, setValue] = useState('')
  const [selectedModel, setSelectedModel] = useState(models[0])
  
  return (
    <ChatInput
      value={value}
      onChange={setValue}
      onSubmit={() => console.log('Send')}
      models={models}
      selectedModel={selectedModel}
      onModelChange={setSelectedModel}
    />
  )
}
```

### With Mentions

```tsx
import { useMentions } from '@synteraiq/design-system'

function MyChat() {
  const [value, setValue] = useState('')
  const {
    mentions,
    removeMention,
    showAutocomplete,
    autocompleteResults,
    selectedIndex,
    handleInputChange,
    selectAutocompleteItem,
    closeAutocomplete,
  } = useMentions({
    onSearch: async (query) => {
      // Your search implementation
      return []
    }
  })
  
  return (
    <ChatInput
      value={value}
      onChange={(val) => {
        setValue(val)
        handleInputChange(val, val.length)
      }}
      onSubmit={() => console.log('Send')}
      mentions={mentions}
      onMentionRemove={removeMention}
      showMentionAutocomplete={showAutocomplete}
      mentionAutocompleteResults={autocompleteResults}
      selectedMentionIndex={selectedIndex}
      onMentionSelect={selectAutocompleteItem}
      onMentionAutocompleteClose={closeAutocomplete}
    />
  )
}
```

### Full Featured

```tsx
import { Upload, Link, FileText, Settings } from 'lucide-react'

const actions = [
  { id: 'integrations', label: 'Integrations', icon: Settings },
  { id: 'upload', label: 'Upload Files', icon: Upload },
  { id: 'paste', label: 'Paste Content', icon: FileText },
  { id: 'url', label: 'Add URL', icon: Link },
]

function MyChat() {
  const [value, setValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [improveEnabled, setImproveEnabled] = useState(false)
  
  return (
    <ChatInput
      value={value}
      onChange={setValue}
      onSubmit={() => {
        setIsLoading(true)
        // Send message
      }}
      onStop={() => setIsLoading(false)}
      isLoading={isLoading}
      improveEnabled={improveEnabled}
      onImproveToggle={setImproveEnabled}
      actions={actions}
      onAttachmentClick={() => console.log('Attach')}
      // ... plus mentions and model selection
    />
  )
}
```

## Props

### Core Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `string` | - | **Required.** Current input value |
| `onChange` | `(value: string) => void` | - | **Required.** Called when value changes |
| `onSubmit` | `() => void` | - | **Required.** Called when user submits |
| `onStop` | `() => void` | - | Called when user stops generation |
| `placeholder` | `string` | `"What are you trying to accomplish?"` | Textarea placeholder |
| `disabled` | `boolean` | `false` | Disable all interactions |
| `isLoading` | `boolean` | `false` | Show loading state (Stop button) |

### Mention Props

| Prop | Type | Description |
|------|------|-------------|
| `mentions` | `AnyMention[]` | Currently selected mentions |
| `onMentionAdd` | `(mention) => void` | Called when mention added |
| `onMentionRemove` | `(id) => void` | Called when mention removed |
| `showMentionAutocomplete` | `boolean` | Show autocomplete dropdown |
| `mentionAutocompleteResults` | `MentionSearchResult[]` | Results to display |
| `selectedMentionIndex` | `number` | Selected result index |
| `onMentionSelect` | `(mention) => void` | Called when result selected |
| `onMentionAutocompleteClose` | `() => void` | Called to close dropdown |

### Model Selection Props

| Prop | Type | Description |
|------|------|-------------|
| `selectedModel` | `ModelOption` | Currently selected model |
| `models` | `ModelOption[]` | Available models |
| `onModelChange` | `(model) => void` | Called when model changes |

### Feature Props

| Prop | Type | Description |
|------|------|-------------|
| `improveEnabled` | `boolean` | Improve toggle state |
| `onImproveToggle` | `(enabled) => void` | Called when toggled |
| `actions` | `ActionConfig[]` | Action buttons to show |
| `onAttachmentClick` | `() => void` | Called when attachment clicked |

### Layout Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `minHeight` | `number` | `60` | Minimum textarea height (px) |
| `maxHeight` | `number` | `200` | Maximum textarea height (px) |
| `className` | `string` | - | Additional CSS class |

## Keyboard Shortcuts

- **Enter** - Submit message
- **Shift + Enter** - New line
- **Cmd/Ctrl + Enter** - Submit message (alternative)
- **Escape** - Close autocomplete dropdown
- **Arrow Up/Down** - Navigate autocomplete (when using `useMentions`)
- **Enter** - Select autocomplete item (when using `useMentions`)

## Styling

The component uses CSS Modules with Geist-inspired design tokens:

```css
/* Primary brand color */
border: 2px solid #6366f1;

/* Hover/focus states */
border-color: #4f46e5;
box-shadow: 0 6px 20px rgba(99, 102, 241, 0.3);

/* Spacing */
padding: 16px;
gap: 12px;
border-radius: 16px;
```

## Composition

ChatInput is built from smaller components:

- **AutoExpandTextarea** - Self-adjusting textarea
- **MentionChip** - Display selected mentions
- **MentionDropdown** - Autocomplete for mentions
- **ActionBar** - Quick action buttons

You can use these components individually if you need more control.

## Best Practices

1. **Always provide `onStop`** when using `isLoading` state
2. **Use `useMentions` hook** for full mention functionality
3. **Provide model descriptions** for better UX
4. **Keep actions list short** (4-6 items max)
5. **Set reasonable min/max heights** based on your layout

## Examples in Storybook

- **Default** - Basic input
- **With Mentions** - Pre-selected mentions
- **With Actions** - Action buttons bar
- **Loading** - Stop button state
- **Disabled** - Inactive state
- **Full Featured** - All features enabled

## Related Components

- `AutoExpandTextarea` - Just the expanding textarea
- `MentionChip` - Display individual mentions
- `MentionDropdown` - Autocomplete dropdown
- `ActionBar` - Action buttons below input
- `useMentions` - Hook for mention state management

