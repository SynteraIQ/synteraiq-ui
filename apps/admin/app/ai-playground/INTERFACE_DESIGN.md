# 🎨 AI Playground Interface Design (Cursor Style)

## Exact Interface Layout

```
┌─────────────────────────────────────────────────────────────────┐
│ 🎪 AI Playground                              [Agent] [⚙️ Settings] │
│ Test and explore AI capabilities with your backend              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Chat Messages Area (scrollable)                          │   │
│  │                                                           │   │
│  │  User: "Hello!"                                           │   │
│  │  Assistant: "Hi! How can I help you today?"             │   │
│  │                                                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ @ Chat with [Agent][Plan][Ask]       Model: [GPT-4o ▼]  │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │ [+][📎] What are you trying to accomplish?     [🎤][➤]  │   │
│  └─────────────────────────────────────────────────────────┘   │
│  🚀 Press Enter to send, Shift+Enter for new line            │
└─────────────────────────────────────────────────────────────────┘
```

## Cursor-Style Input Box

### **Top Bar - Mode Selector + Model Selector**

```
┌────────────────────────────────────────────────────────┐
│ @ Chat with [Agent][Plan][Ask]    Model: [GPT-4o ▼]  │
├────────────────────────────────────────────────────────┤
│ [+][📎] What are you trying to accomplish?   [🎤][➤]  │
└────────────────────────────────────────────────────────┘
```

### **Mode Selector (Left Side)**
- **Agent** - Chat with AI agents
- **Plan** - Create execution plans
- **Ask** - Ask questions
- Visual: Tab-style buttons
- Selected mode is highlighted
- Hover effects for better UX

### **Model Selector (Right Side)**
- Dropdown button showing current model
- Click to open dropdown menu
- Shows all available models from backend
- Model name + description
- Checkmark (✓) for selected model

### **Model Dropdown (When Opened)**

```
┌─────────────────────────────────────┐
│  ✓ Auto                              │
│     Automatically select best       │
│                                     │
│    GPT-4o                           │
│     Most capable model              │
│                                     │
│    GPT-4o Mini                      │
│     Fast and efficient              │
│                                     │
│    Claude 3.5 Sonnet                │
│     Balanced performance            │
│                                     │
│    Claude 3.5 Haiku                  │
│     Fast and affordable             │
│                                     │
│    Bedrock Claude                   │
│     AWS Bedrock Claude              │
└─────────────────────────────────────┘
```

## Component Structure

### **ChatInput Component (Redesigned)**
- **Location**: `components/ChatInput.tsx`
- **Props**:
  - `value: string` - Input value
  - `onChange: (value: string) => void` - Input change handler
  - `onSend: () => void` - Send message
  - `onEnhance: () => void` - Enhance prompt
  - `improveEnabled: boolean` - Improve toggle state
  - `onImproveToggle: (enabled: boolean) => void` - Toggle improve
  - `showImproveToggle?: boolean` - Show improve toggle (optional)
  - `isLoading: boolean` - Loading state
  - `selectedModel: string` - Currently selected model ID
  - `onModelChange: (modelId: string) => void` - Model change callback
  - `selectedMode: 'agent' | 'plan' | 'ask'` - Currently selected mode
  - `onModeChange: (mode: 'agent' | 'plan' | 'ask') => void` - Mode change callback
  - `showModelSelector?: boolean` - Show model selector (optional, default: true)

### **Features**:
1. **Top Bar**: 
   - Mode selector (Agent/Plan/Ask) on left
   - Model selector dropdown on right
   - Border separator

2. **Input Area**:
   - Attachment buttons ([+][📎]) on left
   - Textarea in center (auto-expanding)
   - Voice input + Send button on right

3. **Model Fetching**:
   - Fetches from `/api/models` on mount
   - Fallback models if backend unavailable
   - Loading state while fetching

4. **Dropdown**:
   - Click outside to close
   - Hover effects
   - Checkmark for selected model
   - Smooth animations

## Data Flow

### **Page State:**
```typescript
selectedMode: 'agent' | 'plan' | 'ask'  // Default: 'agent'
selectedModel: string                    // Default: 'auto'
```

### **Chat Request:**
```typescript
POST /api/chat
{
  "message": "Hello!",
  "agent_type": "general",    // From Agent Selector (header)
  "model": "openai-gpt-4o",   // From Model Selector (input box)
  "mode": "agent",             // From Mode Selector (input box)
  "session_id": null,
  "context": {}
}
```

### **Model Fetching:**
```
ChatInput component mounts
  ↓
Fetches /api/models
  ↓
/api/models → Backend /chat/models
  ↓
Backend returns available models
  ↓
ChatInput displays models in dropdown
```

## Model Data Structure

```typescript
interface Model {
  id: string              // e.g., "openai-gpt-4o"
  name: string            // e.g., "GPT-4o"
  provider: string        // e.g., "openai", "claude", "bedrock", "auto"
  description?: string    // e.g., "Most capable model"
}
```

## Backend Integration

### **Expected Endpoint:**
```
GET /chat/models
Authorization: Bearer <token>

Response:
{
  "models": [
    {
      "id": "auto",
      "name": "Auto",
      "provider": "auto",
      "description": "Automatically select the best model"
    },
    {
      "id": "openai-gpt-4o",
      "name": "GPT-4o",
      "provider": "openai",
      "description": "Most capable model"
    },
    // ... more models from account settings/config
  ]
}
```

### **Chat Request:**
```
POST /chat/message
{
  "message": "Hello!",
  "agent_type": "general",
  "model": "openai-gpt-4o",  // Selected model
  "mode": "agent",            // Selected mode
  "session_id": null,
  "context": {}
}
```

## Settings Integration

In Settings Modal:
- **"Show Model Selector"** toggle
- Description: "In chat input (Cursor style)"
- When OFF: Model selector hidden in input top bar
- When ON: Model selector visible (default)

- **"Show Agent Selector"** toggle
- In header (top right)

- **"Show Improve Toggle"** toggle
- In chat input (left side)

## User Experience Flow

1. **Page Loads**:
   - ChatInput fetches models from backend
   - Shows "Agent" mode by default
   - Shows "Auto" model by default

2. **User Selects Mode**:
   - Click Agent/Plan/Ask tabs
   - Selected mode is highlighted
   - Mode changes immediately

3. **User Selects Model**:
   - Click model dropdown button
   - Dropdown opens with all models
   - Click a model to select
   - Dropdown closes
   - Button updates to show selected model

4. **User Types Message**:
   - Input expands as needed
   - Enter to send (Shift+Enter for new line)
   - Message sent with selected mode + model

5. **Backend Integration**:
   - Backend receives mode, model, agent_type
   - Backend uses appropriate model/provider
   - Response displayed in chat

---

**This is the exact Cursor-style interface!** 🎯

## Visual Comparison

### Before (ChatGPT Style):
```
┌─────────────────────────┐
│   Chat Messages         │
├─────────────────────────┤
│   [Model Selector ▼]    │ ← Separate, above input
│ ┌─────────────────────┐ │
│ │ Input box           │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

### After (Cursor Style):
```
┌─────────────────────────┐
│   Chat Messages         │
├─────────────────────────┤
│ ┌─────────────────────┐ │
│ │ @ [Agent][Plan][Ask] │ │ ← Mode + Model in top bar
│ │        [Model ▼]    │ │
│ ├─────────────────────┤ │
│ │ [+] Input box   [>] │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

---

**Key Differences:**
1. ✅ Model selector INSIDE input box (top bar)
2. ✅ Mode selector (Agent/Plan/Ask) added
3. ✅ Cleaner, more integrated design
4. ✅ Matches Cursor's UI pattern
