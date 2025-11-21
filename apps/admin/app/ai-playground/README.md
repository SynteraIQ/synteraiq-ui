# 🎪 AI Playground

A beautiful, modern AI chat interface with **redesigned chat input matching the screenshot**.

## Features ✨

### Chat Input (Redesigned to Match Screenshot) 🎯

#### Layout
- **"Chat with" Header** - Small @ icon with grey label at top
- **Large @ Symbol** - Prominent visual indicator for mentions
- **Spacious Input Area** - Auto-expanding textarea with comfortable padding
- **Bottom Controls**:
  - **Left**: Attachment button + Improve toggle (ON/OFF)
  - **Right**: Model selector dropdown + Send/Stop button
- **Helper Text** - Blue hint text below input
- **Action Buttons Bar** - Integrations, Upload Files, Paste Content, Add URL

#### @ Mentions System
- Type `@` to mention files, documents, models, and agents
  - `@` Files - Workspace files (mock for now)
  - `@` Documents - Knowledge base documents (live search)
  - `@` Models - GPT-4o, Claude 3.5 Sonnet/Haiku, etc.
  - `@` Agents - General, Budget, Approval, Workflow, Data
- Selected mentions appear as colored chips
- Real-time autocomplete with keyboard navigation

#### Interactive Elements
- **Improve Toggle** - Enable/disable prompt enhancement (green when ON)
- **Model Selector** - Quick switch between AI models (dark dropdown)
- **Send/Stop Button** - Blue send (→) or red stop (■) based on state
- **Auto-Expand** - Textarea grows as you type

#### Keyboard Shortcuts
- `Enter` - Send message
- `Shift+Enter` - New line
- `Cmd/Ctrl+Enter` - Force send
- `↑↓` - Navigate mentions dropdown
- `Esc` - Cancel/close dropdown

### Other Features
- **Modern UI** - Clean design with indigo border and shadow
- **Real-time Chat** - Streaming responses from backend
- **Agent Selector** - Switch between AI agent types in header

## Access

Navigate to: `http://localhost:3000/ai-playground`

## Components

```
ai-playground/
├── page.tsx                       # Main page with CursorChatInput
├── types/
│   └── mention.types.ts           # Mention system types
├── api/
│   └── mention-search-api.ts      # Search for mentions
├── hooks/
│   ├── useMentions.ts             # Mentions state management
│   └── useAutoExpandTextarea.ts   # Auto-expand logic
└── components/
    ├── CursorChatInput.tsx        # Main Cursor-style input
    ├── MentionChip.tsx            # Visual mention chips
    ├── MentionAutocomplete.tsx    # Autocomplete dropdown
    ├── ChatMessages.tsx           # Message display
    ├── ModelSelectorInline.tsx    # Inline model selector
    └── AgentSelector.tsx          # Agent dropdown
```

## Backend Integration

Calls your existing API:
- `POST /chat/message` - Send messages
- Uses your agent types: general, budget, approval, workflow, data

## Setup

1. **Install dependencies:**
   ```bash
   cd /Users/sgurubelli/aiplatform/synteraiq-ui
   npm install
   ```

2. **Start backend:**
   ```bash
   # Your Python backend on port 8000
   cd /Users/sgurubelli/aiplatform/synteraiq-engine
   # ... start your FastAPI server
   ```

3. **Start frontend:**
   ```bash
   cd /Users/sgurubelli/aiplatform/synteraiq-ui
   npm run dev:admin
   ```

4. **Visit:**
   ```
   http://localhost:3000/ai-playground
   ```

## Authentication

Update the Bearer token in `page.tsx` line 33:
```typescript
'Authorization': `Bearer ${localStorage.getItem('token')}`
```

Or use your existing auth mechanism.

## Customization

### Add New Agent Types
Edit `AgentSelector.tsx` to add more agents.

### Change Backend URL
Edit `page.tsx` line 27:
```typescript
const response = await fetch('http://localhost:8000/chat/message', {
```

### Customize Styling
All components use Geist UI. Modify inline styles or add custom CSS.

## Usage

### Using @ Mentions

1. Type `@` anywhere in the input
2. Start typing to search files, docs, models, or agents
3. Use arrow keys to navigate results
4. Press Enter to select
5. Selected mentions appear as colored chips above input
6. Click X on chips to remove them
7. Mentions are sent with your message for better context

### Keyboard Shortcuts

- `Enter` - Send your message
- `Shift + Enter` - Add a new line
- `Cmd/Ctrl + Enter` - Force send (even with Shift held)
- `Cmd/Ctrl + K` - Clear input and focus
- `Esc` - Cancel input or close mentions dropdown
- `↑↓` - Navigate mentions dropdown
- Click Stop button to interrupt generation

## Next Steps

- [x] Cursor-style chat input with @ mentions
- [x] Auto-expanding textarea
- [x] Inline model selector
- [x] Keyboard shortcuts
- [x] Stop generation button
- [ ] Real file system integration for @files
- [ ] Add streaming responses (Server-Sent Events)
- [ ] Persist conversation history
- [ ] Enhanced markdown rendering
- [ ] Code syntax highlighting with copy button

## Dependencies Added

```json
{
  "@geist-ui/core": "^2.3.8",
  "@geist-ui/icons": "^1.0.1",
  "ai": "^3.4.0"
}
```

Already in your project:
- `react-speech-recognition` (for voice input)

---

Built with ❤️ using Geist UI

