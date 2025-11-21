# MentionSystem

A flexible @ mentions system for chat interfaces with autocomplete, chips, and type-safe search.

## Components

### MentionChip

Displays a selected mention as a colored chip with remove functionality.

```tsx
import { MentionChip } from '@synteraiq/design-system'

<MentionChip
  mention={{
    id: 'doc-1',
    type: 'document',
    label: 'Q4 Report',
    doc_id: 'doc-123',
    title: 'Q4 Report'
  }}
  onRemove={(id) => console.log('Removed:', id)}
/>
```

### useMentions Hook

Manages mention state and autocomplete behavior.

```tsx
import { useMentions } from '@synteraiq/design-system'

const { mentions, addMention, showAutocomplete, autocompleteResults } = useMentions({
  onSearch: async (query) => {
    // Your search implementation
    return { items: [], total: 0, query }
  },
  debounceMs: 150
})
```

## Features

- 🎨 **Type-based styling** - Different colors for files, documents, models, agents
- ⌨️ **Keyboard navigation** - Arrow keys, Enter, Escape
- 🔍 **Debounced search** - Efficient API calls
- 🎯 **Type-safe** - Full TypeScript support
- 💅 **CSS Modules** - Scoped, maintainable styles
- ♿ **Accessible** - ARIA labels, keyboard support

## Mention Types

- **file** - Workspace files (blue)
- **document** - Knowledge base documents (green)
- **model** - AI models (purple)
- **agent** - AI agents (orange)

## Examples

See [Storybook](https://storybook.synteraiq.com) for interactive examples.


