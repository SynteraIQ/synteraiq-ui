# ChatDrawer Component

A production-ready slide-in drawer component that provides contextual AI chat assistance for your application.

## Features

- 🎨 Smooth slide-in/slide-out animations
- 💬 Full ChatProvider integration
- 🎯 Context-aware suggestions and actions
- 📎 File attachments support
- @ @mentions system (files, documents, models, agents)
- ⌨️ Keyboard navigation and shortcuts
- ♿ Fully accessible (ARIA labels, focus management)
- 📱 Responsive design (mobile and desktop)
- 🎭 Loading states and error handling
- 🔄 Conversation history

## Installation

The ChatDrawer is part of the `@synteraiq/design-system` package:

```bash
npm install @synteraiq/design-system
```

## Basic Usage

```tsx
import { ChatDrawer, GENERAL_CONTEXT } from '@synteraiq/design-system';
import { useState } from 'react';

function MyApp() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsChatOpen(true)}>
        Open Chat
      </button>

      <ChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        context={GENERAL_CONTEXT}
      />
    </>
  );
}
```

## Props API

### ChatDrawer

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `isOpen` | `boolean` | **required** | Controls drawer visibility |
| `onClose` | `() => void` | **required** | Callback when drawer should close |
| `width` | `string` | `'400px'` | Drawer width (full-width on mobile) |
| `position` | `'left' \| 'right'` | `'right'` | Slide direction |
| `context` | `PageContext` | `undefined` | Page context for suggestions |
| `apiUrl` | `string` | `'/api/v1/chat/message'` | Chat API endpoint |
| `enableAttachments` | `boolean` | `false` | Enable file uploads |
| `enableMentions` | `boolean` | `false` | Enable @mentions |
| `enableTypingIndicator` | `boolean` | `true` | Show typing animation |
| `className` | `string` | `''` | Custom CSS class |
| `sessionId` | `string` | `undefined` | Resume existing conversation |
| `onSessionCreated` | `(id: string) => void` | `undefined` | Callback on new session |

### PageContext

```typescript
interface PageContext {
  contextType: string;          // e.g., 'capex-proposals'
  title: string;                // Drawer header title
  suggestions: string[];        // Quick suggestion prompts
  actions?: string[];           // Quick action buttons
  agent?: string;               // Agent name
  apiUrl?: string;              // Override API URL
  enableAttachments?: boolean;  // Override attachments setting
  enableMentions?: boolean;     // Override mentions setting
}
```

## Page Contexts

Pre-configured contexts for different pages:

### CapEx Proposals Context

```tsx
import { ChatDrawer, CAPEX_PROPOSALS_CONTEXT } from '@synteraiq/design-system';

<ChatDrawer
  isOpen={isOpen}
  onClose={handleClose}
  context={CAPEX_PROPOSALS_CONTEXT}
/>
```

**Features:**
- Contextual suggestions: "Create proposal", "Check budget", "Review approval"
- Quick actions: "Summarize proposals", "Find similar projects"
- File attachments and @mentions enabled

### Dashboard Context

```tsx
import { ChatDrawer, DASHBOARD_CONTEXT } from '@synteraiq/design-system';

<ChatDrawer
  isOpen={isOpen}
  onClose={handleClose}
  context={DASHBOARD_CONTEXT}
/>
```

**Features:**
- Analytics-focused suggestions
- Report generation actions
- Budget and variance analysis

### Knowledge Base Context

```tsx
import { ChatDrawer, KNOWLEDGE_BASE_CONTEXT } from '@synteraiq/design-system';

<ChatDrawer
  isOpen={isOpen}
  onClose={handleClose}
  context={KNOWLEDGE_BASE_CONTEXT}
/>
```

**Features:**
- Document search and Q&A
- Policy and procedure lookups
- File upload for new documents

### Available Contexts

- `CAPEX_PROPOSALS_CONTEXT` - CapEx proposal workflows
- `DASHBOARD_CONTEXT` - Analytics and reporting
- `KNOWLEDGE_BASE_CONTEXT` - Document Q&A
- `APPROVALS_CONTEXT` - Approval workflows
- `SETTINGS_CONTEXT` - Configuration help
- `AOP_PROJECTS_CONTEXT` - Project management
- `GENERAL_CONTEXT` - Fallback/default

## Advanced Usage

### With FloatingChatButton

```tsx
import { ChatDrawer, FloatingChatButton } from '@synteraiq/design-system';
import { getContextForPage } from '@synteraiq/design-system/components/chat-drawer/page-contexts.config';

function MyPage() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const pageContext = getContextForPage(window.location.pathname);

  return (
    <>
      <FloatingChatButton
        onClick={() => setIsChatOpen(true)}
        isOpen={isChatOpen}
      />

      <ChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        context={pageContext}
        enableMentions
        enableAttachments
      />
    </>
  );
}
```

### Custom Context

```tsx
const myCustomContext: PageContext = {
  contextType: 'custom-page',
  title: 'My Custom Assistant',
  suggestions: [
    'Help me with X',
    'Show me Y',
    'Explain Z',
  ],
  actions: ['Quick Action 1', 'Quick Action 2'],
  agent: 'custom-agent',
  enableAttachments: true,
  enableMentions: false,
};

<ChatDrawer
  isOpen={isOpen}
  onClose={handleClose}
  context={myCustomContext}
/>
```

### With Custom API Handler

```tsx
import { ChatProvider } from '@synteraiq/design-system';

function MyApp() {
  const customFetch = async (params: any) => {
    const response = await fetch('/my-api/chat', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    return response.json();
  };

  return (
    <ChatProvider handleFetch={customFetch}>
      <ChatDrawer
        isOpen={isOpen}
        onClose={handleClose}
        context={GENERAL_CONTEXT}
      />
    </ChatProvider>
  );
}
```

## Keyboard Shortcuts

- **Escape** - Close drawer
- **Tab** - Cycle through focusable elements
- **Enter** - Send message
- **Shift + Enter** - New line in message
- **@ + text** - Trigger mentions autocomplete

## Accessibility

The ChatDrawer is fully accessible with:

- **ARIA attributes**: `role="dialog"`, `aria-modal="true"`, `aria-label`
- **Focus management**: Focus trapped within drawer when open
- **Keyboard navigation**: Full keyboard support
- **Screen reader support**: Proper announcements for all interactions
- **Color contrast**: WCAG AA compliant

## Styling

### CSS Modules

The component uses CSS modules for styling. Import and customize:

```css
/* Override default styles */
.customDrawer {
  width: 500px;
  box-shadow: 0 0 50px rgba(0, 0, 0, 0.3);
}
```

```tsx
<ChatDrawer
  className="customDrawer"
  // ... other props
/>
```

### Responsive Behavior

- **Desktop (≥ 769px)**: Fixed width (default 400px), max-width 600px
- **Mobile (< 768px)**: Full-width, covers entire screen
- **Animations**: Optimized for 60fps with GPU acceleration

## API Integration

### Expected Response Format

```typescript
{
  success: boolean;
  response: {
    id: string;
    text: string;
    timestamp: string;
    agent?: string;
    metadata?: Record<string, any>;
    dynamic_components?: BaseComponentSchema[];
  };
  session_id?: string;
}
```

### Mentions Search API

```typescript
GET /api/v1/chat/mentions/search?query={text}&type={file|document|model|agent}

Response:
{
  items: Array<{
    id: string;
    type: 'file' | 'document' | 'model' | 'agent';
    label: string;
    description?: string;
    // ... other type-specific fields
  }>;
  total: number;
  query: string;
}
```

### File Upload API

```typescript
POST /api/v1/chat/upload
Content-Type: multipart/form-data

Response:
{
  success: boolean;
  files: Array<{
    id: string;
    name: string;
    size: number;
    type: string;
    url: string;
  }>;
}
```

## Performance Considerations

- **Lazy loading**: ChatProvider only loads when drawer opens
- **Virtual scrolling**: For long message lists (consider react-window)
- **Debounced search**: @mention search debounced to 300ms
- **GPU acceleration**: CSS transforms for smooth animations
- **Message pagination**: Load more messages on scroll

## Troubleshooting

### Drawer doesn't open

- Verify `isOpen` prop is set to `true`
- Check for z-index conflicts (drawer uses z-index: 9999)
- Ensure component is rendered in DOM

### Animations are janky

- Reduce animation complexity for low-end devices
- Check for layout thrashing
- Ensure `will-change: transform` is applied

### @Mentions not working

- Verify `enableMentions` is `true`
- Check API endpoint returns correct format
- Ensure ChatProvider is properly configured

### File uploads fail

- Verify `enableAttachments` is `true`
- Check API endpoint accepts `multipart/form-data`
- Verify CORS settings allow file uploads

## Browser Support

- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile Safari: iOS 12+
- Chrome Mobile: Latest

## Examples

See Storybook for 23+ interactive examples:

```bash
npm run storybook
```

Navigate to: **Chat > ChatDrawer**

## Related Components

- `FloatingChatButton` - Floating action button to trigger chat
- `ChatProvider` - React context for chat state management
- `AdvancedChatInput` - Standalone chat input component
- `ChatMessages` - Message display component

## License

Part of SynteraIQ Design System - Internal use only

## Support

For issues or questions, contact the design system team or create an issue in the repository.

