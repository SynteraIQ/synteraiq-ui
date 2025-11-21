# 🗂️ Two Chat Systems Explained

## Overview

Your design system has **TWO separate chat implementations**:

1. **Basic Chat System** (`ai/ai-chat/`) - Simple, existing
2. **Advanced Chat System** (`chat/`) - Feature-rich, new with Storybook

---

## 📁 Folder Structure

```
packages/design-system/components/
├── ai/
│   └── ai-chat/                    ← OLD/EXISTING System
│       ├── Chat.tsx
│       ├── ChatInput.tsx           ← Simple input
│       ├── ChatMessages.tsx
│       ├── ChatProvider.tsx
│       └── ...
│
└── chat/                           ← NEW/ADVANCED System
    ├── ChatInput/                  ← Advanced input with @ mentions
    ├── MentionSystem/              ← @ mention chips & dropdown
    ├── AutoExpandTextarea/         ← Expandable textarea
    └── ActionBar/                  ← Action buttons
```

---

## 🆚 Comparison

### **OLD System** - `ai/ai-chat/`

**Components:**
- `ChatInput` - Basic text input
- `ChatMessages` - Message display
- `Chat` - Complete chat interface
- `ChatProvider` - State management
- `ChatContainer` - Layout wrapper

**Features:**
- ✅ Simple and straightforward
- ✅ Already integrated in app
- ✅ Works with `useChat` hook
- ❌ No @ mentions
- ❌ No model selector in input
- ❌ No Storybook stories

**Use Case:**
- Existing features
- Simple chat needs
- Quick implementation

---

### **NEW System** - `chat/`

**Components:**
- `AdvancedChatInput` - Feature-rich input (renamed to avoid conflict)
- `MentionChip` - Display @ mentions
- `MentionDropdown` - Autocomplete for mentions
- `AutoExpandTextarea` - Self-adjusting textarea
- `ActionBar` - Quick action buttons

**Features:**
- ✅ @ Mentions for files/docs/models/agents
- ✅ Inline model selector
- ✅ Improve toggle
- ✅ Attachment support
- ✅ Action buttons bar
- ✅ Auto-expanding textarea
- ✅ 41 Storybook stories
- ✅ Fully documented
- ✅ Modular & composable

**Use Case:**
- AI Playground
- Advanced chat features
- Custom chat implementations
- Testing in Storybook

---

## 📦 How to Import

### **OLD System**

```typescript
import {
  ChatInput,           // Basic input
  ChatMessages,        // Message display
  Chat,                // Complete chat
  ChatProvider,        // State management
  useChat,             // Chat hook
} from '@synteraiq/design-system'
```

### **NEW System**

```typescript
import {
  AdvancedChatInput,        // Main advanced input (was ChatInput)
  MentionChip,              // Mention tag display
  MentionDropdown,          // Autocomplete dropdown
  AutoExpandTextarea,       // Expandable textarea
  ActionBar,                // Action buttons
  useMentions,              // Mention hook
  useAutoExpand,            // Auto-expand hook
} from '@synteraiq/design-system'
```

**Note:** The new `ChatInput` is exported as `AdvancedChatInput` to avoid naming conflicts with the old one.

---

## 🎯 Which One to Use?

### Use **OLD System** (`ChatInput`) when:
- ✅ Working on existing features
- ✅ Need simple chat quickly
- ✅ Using existing `ChatProvider`
- ✅ Don't need @ mentions or advanced features

### Use **NEW System** (`AdvancedChatInput`) when:
- ✅ Building AI Playground
- ✅ Need @ mentions
- ✅ Want model selection in input
- ✅ Need action buttons
- ✅ Want to test in Storybook
- ✅ Need modular composition

---

## 💡 Example Usage

### **OLD System Example**

```typescript
import { Chat, ChatProvider } from '@synteraiq/design-system'

function MyPage() {
  return (
    <ChatProvider>
      <Chat />
    </ChatProvider>
  )
}
```

### **NEW System Example**

```typescript
import {
  AdvancedChatInput,
  useMentions,
  type ModelOption
} from '@synteraiq/design-system'

const models: ModelOption[] = [
  { id: 'gpt4', label: 'GPT-4' },
  { id: 'claude', label: 'Claude' },
]

function AIPlayground() {
  const [input, setInput] = useState('')
  const [selectedModel, setSelectedModel] = useState(models[0])
  
  const {
    mentions,
    removeMention,
    showAutocomplete,
    autocompleteResults,
    // ... other mention props
  } = useMentions({ onSearch: searchMentions })
  
  return (
    <AdvancedChatInput
      value={input}
      onChange={setInput}
      onSubmit={handleSubmit}
      
      // Mentions
      mentions={mentions}
      onMentionRemove={removeMention}
      showMentionAutocomplete={showAutocomplete}
      mentionAutocompleteResults={autocompleteResults}
      // ...
      
      // Model selection
      models={models}
      selectedModel={selectedModel}
      onModelChange={setSelectedModel}
      
      // Actions
      actions={[
        { id: 'upload', label: 'Upload', icon: <Upload /> }
      ]}
    />
  )
}
```

---

## 🔄 Migration Path

If you want to eventually unify the systems:

### **Phase 1: Current State** (Now)
- Both systems coexist
- Use `ChatInput` for existing features
- Use `AdvancedChatInput` for new features

### **Phase 2: Gradual Migration**
- Test `AdvancedChatInput` in AI Playground
- Gather feedback
- Adjust based on needs

### **Phase 3: Consolidation** (Future)
- Choose one as primary
- Migrate old usages to new system
- Deprecate unused system

---

## 📊 Component Locations

### OLD Components
```
/Users/sgurubelli/aiplatform/synteraiq-ui/packages/design-system/components/ai/ai-chat/
```

### NEW Components
```
/Users/sgurubelli/aiplatform/synteraiq-ui/packages/design-system/components/chat/
```

---

## 🎨 Storybook

### OLD System
- ❌ No Storybook stories yet

### NEW System
- ✅ 41 stories across 5 components
- ✅ Interactive testing
- ✅ Full documentation

**Run Storybook:**
```bash
npm run storybook
```

Then navigate to **Chat/** section to see all new components.

---

## ❓ Questions?

### "Why two systems?"
The new system was built to add advanced features (@ mentions, model selection, etc.) that weren't in the original. They coexist for backwards compatibility.

### "Can I use components from both?"
Yes! They're independent. Use `ChatMessages` from old system with `AdvancedChatInput` from new system if you want.

### "Which `ChatInput` am I getting?"
- `ChatInput` → OLD simple version
- `AdvancedChatInput` → NEW feature-rich version

### "Should I rename the folders?"
That's up to you! Options:
- Keep as is (clear separation)
- Rename `chat/` to `advanced-chat/` or `cursor-chat/`
- Rename `ai-chat/` to `basic-chat/`

---

## ✅ Summary

| Aspect | OLD (`ai-chat/`) | NEW (`chat/`) |
|--------|------------------|---------------|
| **Export Name** | `ChatInput` | `AdvancedChatInput` |
| **Features** | Basic | Advanced |
| **@ Mentions** | ❌ | ✅ |
| **Model Selector** | ❌ | ✅ |
| **Storybook** | ❌ | ✅ (41 stories) |
| **Documentation** | Minimal | Complete |
| **Use Cases** | Existing features | AI Playground |

---

**Both systems work fine!** Choose based on your needs. 🎯

