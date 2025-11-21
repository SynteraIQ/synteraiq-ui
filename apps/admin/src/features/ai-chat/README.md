# AI Chat Feature

App-specific implementation of chat functionality using the design-system components.

## Structure

```
ai-chat/
├── api/                  # API integration
├── config/               # Configuration files
├── hooks/                # Feature-specific hooks
└── ui/                   # UI components
```

## Usage

### In a page:

```tsx
import { AIPlaygroundChat } from '@/src/features/ai-chat/ui/AIPlaygroundChat'

export default function PlaygroundPage() {
  return <AIPlaygroundChat />
}
```

## Configuration

### Models

Edit `config/models.ts` to add/remove available models.

### Agents

Edit `config/agents.ts` to configure agent types.

### Actions

Edit `config/actions.ts` to customize action buttons.

## API Integration

### Mention Search

The mention search integrates with:
- **Files**: Mock data (replace in `api/mention-search.api.ts`)
- **Documents**: Knowledge API (`/api/knowledge/documents/list`)
- **Models**: Static config from `config/models.ts`
- **Agents**: Static config from `config/agents.ts`

### Chat API

Implement chat submission in your page or create a dedicated API file.

## Components Used

From `@synteraiq/design-system`:
- `ChatInput` - Main input component
- `MentionChip` - Mention chips
- `useMentions` - Mention state management

## Extending

### Add New Mention Type

1. Add type to `@synteraiq/design-system/components/chat/MentionSystem/mention.types.ts`
2. Add search function in `api/mention-search.api.ts`
3. Update `searchMentions()` to include new type
4. Add icon and color in design-system components

### Add New Action

Add to `config/actions.ts`:

```typescript
{
  id: 'my-action',
  label: 'My Action',
  icon: <MyIcon />,
  onClick: () => { /* implementation */ }
}
```

### Custom Model Selector

Create custom config in `config/models.ts` and pass to ChatInput.


