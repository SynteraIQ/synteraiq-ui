# Panel Component System

A flexible, responsive panel system that adapts to different screen sizes with built-in mobile tab navigation.

## Features

- **Responsive Layout**: Automatically adapts between desktop (side-by-side) and mobile (tabbed) views
- **Persistent State**: Panels remain mounted when switching tabs, preserving state, scroll position, and form data
- **Flexible Sizing**: Support for Tailwind classes, proportional flex sizing, or equal distribution
- **Smooth Transitions**: CSS-based animations for panel switching

## Basic Usage

```tsx
import {
  PanelWrapper,
  Panel,
  PanelHeader,
  PanelItem,
  PanelContent,
} from '@synteraiq/design-system';
import { BarChart, Users } from 'lucide-react';

function MyApp() {
  return (
    <PanelWrapper defaultPanelId="analytics">
      <Panel variant="separated">
        {/* Global header - shown on all screen sizes */}
        <PanelHeader>
          <nav className="flex items-center justify-between px-6 py-4 border-b">
            <h1>My Application</h1>
            <button>Settings</button>
          </nav>
        </PanelHeader>

        {/* Panel items - side-by-side on desktop, tabs on mobile */}
        <PanelItem id="analytics" size="w-2/3" icon={BarChart} label="Analytics">
          <PanelContent>
            <h2>Analytics Dashboard</h2>
            {/* Your analytics content */}
          </PanelContent>
        </PanelItem>

        <PanelItem id="team" size="w-1/3" icon={Users} label="Team">
          <PanelContent>
            <h2>Team Members</h2>
            {/* Your team content */}
          </PanelContent>
        </PanelItem>
      </Panel>
    </PanelWrapper>
  );
}
```

## Components

### PanelWrapper

The outermost wrapper that provides context for all panel components.

**Props:**
- `defaultPanelId?: string` - The ID of the panel to show by default on mobile

```tsx
<PanelWrapper defaultPanelId="chat">
  {/* Panel components */}
</PanelWrapper>
```

### Panel

The main container that handles responsive layout.

**Props:**
- `variant?: "default" | "bordered" | "separated"` - Visual style variant
  - `default`: No spacing or borders
  - `bordered`: Border and rounded corners
  - `separated`: Gap between panels

```tsx
<Panel variant="separated">
  {/* PanelHeader and PanelItems */}
</Panel>
```

### PanelHeader

Global header that appears above all panels. Optional but useful for navigation, branding, etc.

```tsx
<PanelHeader className="border-b">
  <div className="flex items-center justify-between px-6 py-4">
    <Logo />
    <Navigation />
    <UserMenu />
  </div>
</PanelHeader>
```

### PanelItem

Individual panel sections. Multiple PanelItems create the multi-panel layout.

**Props:**
- `id: string` - Unique identifier (required)
- `label?: string` - Label for mobile tab navigation
- `icon?: LucideIcon` - Icon for mobile tab navigation
- `size?: string | number` - Panel size configuration

**Size Options:**
1. **Equal distribution** (default): `size={undefined}` or omit the prop
2. **Tailwind classes**: `size="w-1/2"`, `size="w-80"`, `size="lg:w-1/3"`
3. **Proportional flex**: `size={2}` (takes 2x space compared to flex-1)

```tsx
<PanelItem
  id="main"
  size="flex-1"
  icon={MessageSquare}
  label="Chat"
>
  {/* Content */}
</PanelItem>
```

### PanelContent

Content wrapper for panel items. Provides consistent padding and scrolling behavior.

```tsx
<PanelContent className="p-6">
  {/* Your content here */}
</PanelContent>
```

## Complete Examples

### Example 1: Chat Application (3 Panels)

```tsx
import {
  PanelWrapper,
  Panel,
  PanelHeader,
  PanelItem,
  PanelContent,
} from '@synteraiq/design-system';
import { FolderTree, MessageSquare, HelpCircle } from 'lucide-react';

function ChatApp() {
  return (
    <PanelWrapper defaultPanelId="chat">
      <Panel variant="default">
        <PanelHeader className="border-b">
          <div className="flex items-center justify-between px-6 py-4">
            <h1 className="text-xl font-bold">Chat Application</h1>
            <button>User Menu</button>
          </div>
        </PanelHeader>

        {/* Sidebar - Topics */}
        <PanelItem id="topics" size="w-80" icon={FolderTree} label="Topics">
          <PanelContent>
            <h2 className="text-lg font-semibold mb-4">Topics</h2>
            {/* Topic list */}
          </PanelContent>
        </PanelItem>

        {/* Main Chat Area */}
        <PanelItem id="chat" icon={MessageSquare} label="Chat">
          <PanelContent className="p-0">
            {/* Chat interface - maintains state when switching tabs */}
          </PanelContent>
        </PanelItem>

        {/* Sidebar - FAQ */}
        <PanelItem id="faq" size="w-80" icon={HelpCircle} label="FAQ">
          <PanelContent>
            <h2 className="text-lg font-semibold mb-4">FAQ</h2>
            {/* FAQ list */}
          </PanelContent>
        </PanelItem>
      </Panel>
    </PanelWrapper>
  );
}
```

### Example 2: Dashboard (2 Panels with Proportional Sizing)

```tsx
import {
  PanelWrapper,
  Panel,
  PanelItem,
  PanelContent,
} from '@synteraiq/design-system';
import { BarChart, Settings } from 'lucide-react';

function Dashboard() {
  return (
    <PanelWrapper defaultPanelId="main">
      <Panel variant="bordered">
        {/* Main content takes 2x space */}
        <PanelItem id="main" size={2} icon={BarChart} label="Dashboard">
          <PanelContent>
            <h1>Dashboard</h1>
            {/* Charts and metrics */}
          </PanelContent>
        </PanelItem>

        {/* Settings sidebar takes 1x space */}
        <PanelItem id="settings" size={1} icon={Settings} label="Settings">
          <PanelContent>
            <h2>Settings</h2>
            {/* Settings form */}
          </PanelContent>
        </PanelItem>
      </Panel>
    </PanelWrapper>
  );
}
```

### Example 3: Responsive Width with Tailwind

```tsx
import {
  PanelWrapper,
  Panel,
  PanelItem,
  PanelContent,
} from '@synteraiq/design-system';
import { File, Code } from 'lucide-react';

function Editor() {
  return (
    <PanelWrapper defaultPanelId="editor">
      <Panel variant="separated">
        {/* File explorer - responsive width */}
        <PanelItem
          id="files"
          size="sm:w-full md:w-64 lg:w-80"
          icon={File}
          label="Files"
        >
          <PanelContent>
            {/* File tree */}
          </PanelContent>
        </PanelItem>

        {/* Code editor - takes remaining space */}
        <PanelItem id="editor" icon={Code} label="Editor">
          <PanelContent className="p-0">
            {/* Code editor component */}
          </PanelContent>
        </PanelItem>
      </Panel>
    </PanelWrapper>
  );
}
```

### Example 4: Without Global Header

```tsx
import {
  PanelWrapper,
  Panel,
  PanelItem,
  PanelContent,
} from '@synteraiq/design-system';
import { List, Grid } from 'lucide-react';

function SimpleLayout() {
  return (
    <PanelWrapper defaultPanelId="list">
      <Panel variant="default">
        {/* No PanelHeader - directly show panels */}
        <PanelItem id="list" icon={List} label="List View">
          <PanelContent>
            {/* List content */}
          </PanelContent>
        </PanelItem>

        <PanelItem id="grid" icon={Grid} label="Grid View">
          <PanelContent>
            {/* Grid content */}
          </PanelContent>
        </PanelItem>
      </Panel>
    </PanelWrapper>
  );
}
```

## Responsive Behavior

### Desktop (lg+)
- All panels visible side-by-side
- Horizontal flex layout
- Panels sized according to `size` prop

### Tablet (md)
- 2 panels: Side-by-side
- 3+ panels: Stacked vertically

### Mobile (xs/sm)
- Tab navigation appears at top
- Only one panel visible at a time
- **All panels remain mounted** (preserves state)
- Smooth transitions between panels

## State Preservation

One of the key features of this panel system is that panels **remain mounted** when switching tabs on mobile. This means:

✅ Chat messages and scroll position preserved
✅ Form inputs retain their values
✅ Component state (like open accordions) maintained
✅ API data doesn't need to be refetched

This is achieved by rendering all panels but controlling visibility with CSS (`opacity` and `pointer-events`), rather than unmounting/remounting components.

## Best Practices

1. **Always provide `id`, `label`, and `icon`** for PanelItems to ensure good mobile UX
2. **Use `defaultPanelId`** to specify which panel shows first on mobile
3. **Use PanelContent** for consistent padding and scroll behavior
4. **Keep panel content stateful** - panels remain mounted on tab switch
5. **Test on mobile** to ensure tab navigation works as expected

## Styling

All components accept `className` prop for custom styling:

```tsx
<Panel variant="separated" className="bg-muted">
  <PanelHeader className="bg-primary text-primary-foreground">
    {/* Custom header styles */}
  </PanelHeader>

  <PanelItem id="main" className="border-l-4 border-primary">
    <PanelContent className="p-8">
      {/* Custom content styles */}
    </PanelContent>
  </PanelItem>
</Panel>
```

## Common Patterns

### Chat Application Pattern
- Left sidebar (w-80): Topics/Channels
- Center (flex-1): Main chat
- Right sidebar (w-80): Info/FAQ

### Dashboard Pattern
- Main content (flex-2 or w-2/3): Charts and data
- Sidebar (flex-1 or w-1/3): Filters and settings

### Editor Pattern
- File explorer (w-64): File tree
- Main editor (flex-1): Code editor
- Preview pane (w-96): Live preview

### Documentation Pattern
- Table of contents (w-72): Navigation
- Article content (flex-1): Main content
- Metadata (w-80): Tags, info, related articles
