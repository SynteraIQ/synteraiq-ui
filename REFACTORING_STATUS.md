# Chat Input Refactoring Status

## ✅ Completed

### 1. Storybook Setup
- Created `.storybook/main.ts` configuration
- Created `.storybook/preview.tsx` with decorators
- Ready to run with `npm run storybook`

### 2. MentionSystem (Complete Example)
**Location**: `packages/design-system/components/chat/MentionSystem/`

Files created:
- ✅ `mention.types.ts` - All TypeScript types
- ✅ `useMentions.ts` - Generic hook (no hardcoded API)
- ✅ `MentionChip.tsx` - Component with CSS Modules
- ✅ `MentionChip.module.css` - Scoped styles
- ✅ `MentionChip.stories.tsx` - 6 Storybook stories
- ✅ `index.ts` - Clean exports
- ✅ `README.md` - Full documentation

**Key Improvements**:
- CSS Modules instead of inline styles
- Generic `useMentions` hook that accepts `onSearch` function
- Proper TypeScript types with exports
- Storybook stories for all variants
- Documentation with examples

---

## 🚧 Remaining Work

### Pattern to Follow

Use the MentionChip as a template. For each component:

1. **Create component file** (`ComponentName.tsx`)
   - Extract props interface
   - Import styles from CSS module
   - Use className instead of style objects

2. **Create CSS module** (`ComponentName.module.css`)
   - Convert inline styles to classes
   - Use CSS variables for theming
   - Add hover/focus states

3. **Create stories** (`ComponentName.stories.tsx`)
   - Default story
   - All variants (loading, disabled, with data, etc.)
   - Interactive examples
   - Edge cases

4. **Create exports** (`index.ts`)
   - Export component
   - Export types
   - Export utilities if any

5. **Create README** (`README.md`)
   - Usage examples
   - Props documentation
   - Features list

---

## 📋 Components to Create

### 1. MentionDropdown
**Files needed**:
```
packages/design-system/components/chat/MentionSystem/
├── MentionDropdown.tsx
├── MentionDropdown.module.css
└── MentionDropdown.stories.tsx
```

**Key features**:
- Dropdown positioning (top/bottom)
- Loading state
- Empty state
- Keyboard navigation visual feedback
- Result grouping by type (optional)

**Stories needed**:
- Default (with results)
- Loading
- Empty/No results
- Keyboard navigation
- Long list (scroll)

---

### 2. AutoExpandTextarea
**Location**: `packages/design-system/components/chat/AutoExpandTextarea/`

**Files needed**:
```
├── AutoExpandTextarea.tsx
├── AutoExpandTextarea.module.css
├── useAutoExpand.ts
├── AutoExpandTextarea.stories.tsx
├── index.ts
└── README.md
```

**Key features**:
- Auto-height based on content
- Min/max height props
- Smooth transitions
- Scroll when max height reached

**Component API**:
```typescript
interface AutoExpandTextareaProps {
  value: string
  onChange: (value: string) => void
  onKeyDown?: (e: KeyboardEvent) => void
  placeholder?: string
  disabled?: boolean
  minHeight?: number
  maxHeight?: number
  className?: string
}
```

**Stories needed**:
- Default
- With min/max heights
- Long content
- Disabled

---

### 3. ChatInput (Main Component)
**Location**: `packages/design-system/components/chat/ChatInput/`

**Files needed**:
```
├── ChatInput.tsx
├── ChatInput.module.css
├── ChatInput.stories.tsx
├── index.ts
└── README.md
```

**Component API**:
```typescript
interface ChatInputProps {
  // Value & state
  value: string
  onChange: (value: string) => void
  onSend: (context: ChatContext) => void
  
  // Features (all optional)
  mentionConfig?: MentionConfig
  modelSelector?: ModelSelectorConfig
  actions?: ActionConfig[]
  improveToggle?: boolean
  
  // State
  isLoading?: boolean
  disabled?: boolean
  onStop?: () => void
  
  // Customization
  placeholder?: string
  minHeight?: number
  maxHeight?: number
  className?: string
}

interface ChatContext {
  message: string
  mentions: AnyMention[]
  model?: string
  improveEnabled: boolean
}
```

**Stories needed**:
- Default (minimal)
- With mentions enabled
- With model selector
- With improve toggle
- With action buttons
- Loading state
- Disabled
- All features combined

---

### 4. ActionBar
**Location**: `packages/design-system/components/chat/ActionBar/`

**Files needed**:
```
├── ActionBar.tsx
├── ActionBar.module.css
├── ActionBar.stories.tsx
├── index.ts
└── README.md
```

**Component API**:
```typescript
interface ActionBarProps {
  actions: ActionConfig[]
  onActionClick?: (actionId: string) => void
  className?: string
}

interface ActionConfig {
  id: string
  label: string
  icon: React.ReactNode
  onClick?: () => void
  disabled?: boolean
}
```

**Stories needed**:
- Default (4 actions)
- With custom actions
- Disabled actions
- Many actions (wrapping)

---

## 🔧 App-Specific Layer

### Location: `apps/admin/src/features/ai-chat/`

```
ai-chat/
├── api/
│   ├── mention-search.api.ts      # Search implementation
│   └── chat.api.ts                # Chat API calls
│
├── config/
│   ├── models.ts                  # Model definitions
│   ├── agents.ts                  # Agent types
│   └── actions.ts                 # Action button configs
│
├── hooks/
│   └── useAIChatInput.ts          # Orchestration hook
│
└── ui/
    └── AIPlaygroundChat/
        ├── AIPlaygroundChat.tsx   # Implementation
        └── index.ts
```

### Files to Create:

#### 1. `mention-search.api.ts`
Move existing `mention-search-api.ts` here and export search function:

```typescript
import { MentionSearchResult, MentionType } from '@synteraiq/design-system'

export async function searchMentions(
  query: string,
  types?: MentionType[]
): Promise<MentionSearchResult> {
  // Existing implementation from ai-playground
  // Integrate with real APIs
}
```

#### 2. `models.ts`
```typescript
export const AVAILABLE_MODELS = [
  { id: 'auto', name: 'Auto Select', provider: 'auto' },
  { id: 'openai-gpt-4o', name: 'GPT-4o', provider: 'openai' },
  // ... rest
]
```

#### 3. `actions.ts`
```typescript
import { ActionConfig } from '@synteraiq/design-system'

export const CHAT_ACTIONS: ActionConfig[] = [
  {
    id: 'integrations',
    label: 'Integrations',
    icon: <IntegrationsIcon />,
    onClick: () => { /* implementation */ }
  },
  // ... rest
]
```

#### 4. `useAIChatInput.ts`
Orchestration hook that connects everything:

```typescript
import { useMentions } from '@synteraiq/design-system'
import { searchMentions } from '../api/mention-search.api'

export function useAIChatInput() {
  const mentions = useMentions({
    onSearch: searchMentions,
    debounceMs: 150
  })
  
  const [selectedModel, setSelectedModel] = useState('auto')
  const [improveEnabled, setImproveEnabled] = useState(false)
  
  // ... orchestrate all the pieces
  
  return {
    // Expose everything needed by ChatInput
  }
}
```

#### 5. `AIPlaygroundChat.tsx`
Use the orchestration hook:

```typescript
import { ChatInput } from '@synteraiq/design-system'
import { useAIChatInput } from '../../hooks/useAIChatInput'
import { AVAILABLE_MODELS } from '../../config/models'
import { CHAT_ACTIONS } from '../../config/actions'

export function AIPlaygroundChat() {
  const chatInput = useAIChatInput()
  
  return (
    <ChatInput
      {...chatInput}
      modelSelector={{ models: AVAILABLE_MODELS }}
      actions={CHAT_ACTIONS}
      improveToggle
    />
  )
}
```

---

## 📦 Package.json Updates

### Add Storybook scripts to design-system:

```json
{
  "scripts": {
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build"
  },
  "devDependencies": {
    "@storybook/addon-a11y": "^8.0.0",
    "@storybook/addon-essentials": "^8.0.0",
    "@storybook/addon-interactions": "^8.0.0",
    "@storybook/react": "^8.0.0",
    "@storybook/react-vite": "^8.0.0",
    "storybook": "^8.0.0"
  }
}
```

---

## 🎯 Implementation Checklist

### Phase 1: Complete Design System Components
- [ ] MentionDropdown (component + CSS + stories)
- [ ] AutoExpandTextarea (component + CSS + stories)
- [ ] ChatInput (component + CSS + stories)
- [ ] ActionBar (component + CSS + stories)
- [ ] Update main design-system index.ts exports

### Phase 2: App-Specific Layer
- [ ] Create `features/ai-chat/` directory structure
- [ ] Move mention-search API
- [ ] Create config files (models, agents, actions)
- [ ] Create orchestration hook
- [ ] Create AIPlaygroundChat component

### Phase 3: Integration
- [ ] Update ai-playground page to use new components
- [ ] Test all functionality
- [ ] Fix any TypeScript errors
- [ ] Verify Storybook works

### Phase 4: Documentation & Testing
- [ ] Complete all READMEs
- [ ] Test keyboard navigation
- [ ] Test accessibility
- [ ] Verify light/dark mode
- [ ] Deploy Storybook

---

## 🚀 Quick Start (Continue Implementation)

### 1. Install Storybook dependencies:
```bash
cd packages/design-system
npm install --save-dev @storybook/addon-a11y @storybook/addon-essentials \
  @storybook/addon-interactions @storybook/react @storybook/react-vite storybook
```

### 2. Run Storybook:
```bash
npm run storybook
```

### 3. Follow the MentionChip pattern for each component:
- Copy structure from `MentionChip.tsx` / `.module.css` / `.stories.tsx`
- Adapt for your component
- Test in Storybook
- Repeat

---

## 💡 Tips

### CSS Modules
- Use semantic class names (`.container`, `.button`, `.label`)
- Use CSS variables for colors (`var(--accents-5)`)
- Keep specificity low
- One file per component

### Storybook Stories
- Start with `Default` story
- Add edge cases (empty, loading, error)
- Add interactive examples
- Use `args` for simple cases, `render` for complex

### TypeScript
- Export all types from component files
- Use interfaces for props
- Extend base types when needed
- Keep types co-located with components

---

## 📊 Progress Summary

**Completed**: 30%
- ✅ Storybook configured
- ✅ One complete example (MentionChip)
- ✅ Pattern established
- ✅ Types defined

**Remaining**: 70%
- 🚧 3 more components with CSS + stories
- 🚧 App-specific layer
- 🚧 Integration
- 🚧 Full documentation
- 🚧 Testing

**Estimated effort**: 
- 4-6 hours for remaining components
- 2-3 hours for app layer
- 1-2 hours for integration & testing

---

## 🎓 Learning from MentionChip Example

The MentionChip shows the complete pattern:

1. **Types** - Clean interfaces in separate file
2. **Component** - Uses CSS modules, minimal logic
3. **Styles** - Scoped, maintainable, themeable
4. **Stories** - All variants covered
5. **Exports** - Clean public API
6. **Docs** - Usage examples

Apply this pattern to each remaining component!

---

**Next Step**: Start with MentionDropdown following this exact pattern.

