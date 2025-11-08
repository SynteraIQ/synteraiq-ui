# IQPanel V2 Architecture - Backward Compatible Migration
**Date:** 2025-01-07
**Status:** Final Design
**Strategy:** Page-by-page migration, old and new coexist

---

## Design Philosophy

### Core Principles

1. ✅ **Fully Configurable** - Every section optional
2. ✅ **Backward Compatible** - Old IQPanelView still works
3. ✅ **Gradual Migration** - Migrate one page at a time
4. ✅ **Compound Components** - Semantic, composable structure
5. ✅ **UI Only** - Pure presentation, state managed by parent

---

## Architecture: Compound Components Pattern

### Why Compound Components?

**Advantages:**
- ✅ Semantic structure (clear what goes where)
- ✅ Fully configurable (include/exclude any section)
- ✅ Type-safe (TypeScript knows what props each section needs)
- ✅ Self-documenting (code reads like layout)
- ✅ Flexible composition (rearrange sections)

**Example from React Ecosystem:**
```tsx
// Similar to Radix UI, Headless UI, Chakra UI
<Dialog>
  <Dialog.Trigger />
  <Dialog.Content />
  <Dialog.Close />
</Dialog>
```

---

## New Component Structure

### File Organization

```
packages/design-system/components/iq/iq-panel-v2/
├── IQPanel.tsx                    # Main container
├── IQPanelHeader.tsx              # Optional header section
├── IQPanelToolbar.tsx             # Search, filters, actions
├── IQPanelContent.tsx             # Main content area
├── IQPanelSidebar.tsx             # Left/right sidebars
├── IQPanelChat.tsx                # Chat section (configurable position)
├── IQPanelSelection.tsx           # Selection mode toolbar
├── index.ts                       # Exports
└── types.ts                       # TypeScript types
```

### Component Hierarchy

```
IQPanel (container)
  ├── IQPanel.Header (optional)
  ├── IQPanel.Toolbar (optional)
  ├── IQPanel.Sidebar position="left" (optional)
  ├── IQPanel.Content (required)
  ├── IQPanel.Sidebar position="right" (optional)
  └── IQPanel.Chat (optional, configurable position)
```

---

## Component API Design

### 1. IQPanel (Container)

```tsx
interface IQPanelProps {
  children: React.ReactNode;
  className?: string;
}

export const IQPanel: React.FC<IQPanelProps> & {
  Header: typeof IQPanelHeader;
  Toolbar: typeof IQPanelToolbar;
  Content: typeof IQPanelContent;
  Sidebar: typeof IQPanelSidebar;
  Chat: typeof IQPanelChat;
  Selection: typeof IQPanelSelection;
} = ({ children, className }) => {
  return (
    <div className={cn("relative flex h-full overflow-hidden", className)}>
      {children}
    </div>
  );
};

// Attach sub-components
IQPanel.Header = IQPanelHeader;
IQPanel.Toolbar = IQPanelToolbar;
IQPanel.Content = IQPanelContent;
IQPanel.Sidebar = IQPanelSidebar;
IQPanel.Chat = IQPanelChat;
IQPanel.Selection = IQPanelSelection;
```

---

### 2. IQPanel.Header (Optional)

```tsx
interface IQPanelHeaderProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  breadcrumb?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const IQPanelHeader: React.FC<IQPanelHeaderProps> = ({
  title,
  description,
  icon,
  breadcrumb,
  actions,
  className
}) => {
  if (!title && !description && !breadcrumb) return null;

  return (
    <div className={cn(
      "border-b border-border/20 bg-background px-4 py-3",
      className
    )}>
      {breadcrumb}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon && <div className="text-muted-foreground">{icon}</div>}
          <div>
            {title && <h1 className="text-lg font-semibold">{title}</h1>}
            {description && (
              <p className="text-xs text-muted-foreground/70">{description}</p>
            )}
          </div>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
};
```

**Usage:**
```tsx
<IQPanel.Header
  title="Users"
  description="Manage users across your organization"
  icon={<Users className="h-5 w-5" />}
  actions={<Button>Export</Button>}
/>
```

---

### 3. IQPanel.Toolbar (Optional)

```tsx
interface IQPanelToolbarProps {
  children?: React.ReactNode;
  className?: string;
}

export const IQPanelToolbar: React.FC<IQPanelToolbarProps> & {
  Search: typeof ToolbarSearch;
  Filters: typeof ToolbarFilters;
  Actions: typeof ToolbarActions;
  Group: typeof ToolbarGroup;
} = ({ children, className }) => {
  return (
    <div className={cn(
      "flex items-center gap-2 px-4 py-2 border-b border-border/20 bg-background",
      className
    )}>
      {children}
    </div>
  );
};

// Sub-components for toolbar sections
IQPanelToolbar.Search = ToolbarSearch;
IQPanelToolbar.Filters = ToolbarFilters;
IQPanelToolbar.Actions = ToolbarActions;
IQPanelToolbar.Group = ToolbarGroup;
```

**Sub-components:**

```tsx
// Search component
interface ToolbarSearchProps {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  width?: '40%' | '50%' | '60%';
  className?: string;
}

const ToolbarSearch: React.FC<ToolbarSearchProps> = ({
  placeholder = "Search...",
  value,
  onChange,
  width = '50%',
  className
}) => {
  return (
    <div className={cn("relative", `w-[${width}]`, className)}>
      <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
      <Input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 pl-8 text-sm"
      />
    </div>
  );
};

// Filters group
interface ToolbarFiltersProps {
  children: React.ReactNode;
  className?: string;
}

const ToolbarFilters: React.FC<ToolbarFiltersProps> = ({ children, className }) => {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {children}
    </div>
  );
};

// Actions group
interface ToolbarActionsProps {
  children: React.ReactNode;
  className?: string;
}

const ToolbarActions: React.FC<ToolbarActionsProps> = ({ children, className }) => {
  return (
    <div className={cn("flex items-center gap-2 ml-auto", className)}>
      {children}
    </div>
  );
};

// Generic group (for custom layouts)
interface ToolbarGroupProps {
  children: React.ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

const ToolbarGroup: React.FC<ToolbarGroupProps> = ({
  children,
  align = 'left',
  className
}) => {
  return (
    <div className={cn(
      "flex items-center gap-2",
      align === 'center' && 'mx-auto',
      align === 'right' && 'ml-auto',
      className
    )}>
      {children}
    </div>
  );
};
```

**Usage:**
```tsx
<IQPanel.Toolbar>
  <IQPanel.Toolbar.Search
    placeholder="Search users..."
    value={searchQuery}
    onChange={setSearchQuery}
    width="50%"
  />

  <IQPanel.Toolbar.Filters>
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline" size="sm">Status ▼</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {/* Filter options */}
      </DropdownMenuContent>
    </DropdownMenu>

    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline" size="sm">Role ▼</Button>
      </DropdownMenuTrigger>
    </DropdownMenu>
  </IQPanel.Toolbar.Filters>

  <IQPanel.Toolbar.Actions>
    <Button onClick={handleAddUser}>+ Add User</Button>
  </IQPanel.Toolbar.Actions>
</IQPanel.Toolbar>
```

---

### 4. IQPanel.Content (Required)

```tsx
interface IQPanelContentProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean; // Default: true
}

export const IQPanelContent: React.FC<IQPanelContentProps> = ({
  children,
  className,
  padding = true
}) => {
  return (
    <div className={cn(
      "flex-1 overflow-y-auto",
      padding && "px-4 py-3",
      className
    )}>
      {children}
    </div>
  );
};
```

**Usage:**
```tsx
<IQPanel.Content>
  <LinearTable
    data={users}
    columns={columns}
  />
</IQPanel.Content>
```

---

### 5. IQPanel.Sidebar (Optional, Configurable)

```tsx
interface IQPanelSidebarProps {
  position: 'left' | 'right';
  tabs?: SidebarTab[];
  defaultOpen?: boolean;
  width?: 'sm' | 'md' | 'lg'; // 280px | 320px | 360px
  children?: React.ReactNode;
  className?: string;
}

export const IQPanelSidebar: React.FC<IQPanelSidebarProps> = ({
  position,
  tabs,
  defaultOpen = false,
  width = 'md',
  children,
  className
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const widthClass = {
    sm: 'w-[280px]',
    md: 'w-[320px]',
    lg: 'w-[360px]'
  }[width];

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "h-full w-8 border-l border-border/20 hover:bg-muted/20",
          position === 'left' && "border-l-0 border-r"
        )}
      >
        {position === 'left' ? '→' : '←'}
      </button>
    );
  }

  return (
    <div className={cn(
      "h-full border-l border-border/20 bg-background flex flex-col",
      position === 'left' && "border-l-0 border-r order-first",
      widthClass,
      className
    )}>
      {/* Close button */}
      <button
        onClick={() => setIsOpen(false)}
        className="absolute top-2 right-2 p-1 hover:bg-muted rounded"
      >
        <X className="h-3 w-3" />
      </button>

      {/* Tabs or custom content */}
      {tabs ? <SidebarTabs tabs={tabs} /> : children}
    </div>
  );
};
```

**Usage:**
```tsx
{/* Stats sidebar */}
<IQPanel.Sidebar position="right" width="md" defaultOpen>
  <div className="p-3">
    <h3 className="text-xs font-semibold mb-2">Statistics</h3>
    <StatsCards />
  </div>
</IQPanel.Sidebar>

{/* Filters sidebar */}
<IQPanel.Sidebar position="left" width="sm">
  <FilterPanel />
</IQPanel.Sidebar>
```

---

### 6. IQPanel.Chat (Optional, Configurable Position)

```tsx
interface IQPanelChatProps {
  position?: 'bottom' | 'sidebar-right' | 'modal';
  quickActions?: QuickAction[];
  placeholder?: string;
  onSendMessage?: (message: string) => void;
  messages?: ChatMessage[];
  className?: string;
}

export const IQPanelChat: React.FC<IQPanelChatProps> = ({
  position = 'bottom',
  quickActions,
  placeholder,
  onSendMessage,
  messages,
  className
}) => {
  if (position === 'bottom') {
    return (
      <div className={cn(
        "border-t border-border/20 bg-background px-4 py-3 space-y-2",
        className
      )}>
        {quickActions && <QuickActionChips actions={quickActions} />}
        <ChatInput placeholder={placeholder} onSend={onSendMessage} />
      </div>
    );
  }

  if (position === 'sidebar-right') {
    return (
      <IQPanel.Sidebar position="right" width="lg">
        <div className="flex flex-col h-full">
          <div className="flex-1 overflow-y-auto p-3">
            <ChatMessages messages={messages} />
          </div>
          <div className="border-t border-border/20 p-3 space-y-2">
            {quickActions && <QuickActionChips actions={quickActions} />}
            <ChatInput placeholder={placeholder} onSend={onSendMessage} />
          </div>
        </div>
      </IQPanel.Sidebar>
    );
  }

  // Modal position
  return <ChatModal {...props} />;
};
```

**Usage:**
```tsx
{/* Bottom position */}
<IQPanel.Chat
  position="bottom"
  quickActions={[...]}
  placeholder="Ask about users..."
  onSendMessage={handleChat}
/>

{/* Sidebar position */}
<IQPanel.Chat
  position="sidebar-right"
  messages={chatMessages}
  onSendMessage={handleChat}
/>
```

---

### 7. IQPanel.Selection (Optional, Selection Mode)

```tsx
interface IQPanelSelectionProps {
  count: number;
  actions: SelectionAction[];
  onClearSelection: () => void;
  className?: string;
}

export const IQPanelSelection: React.FC<IQPanelSelectionProps> = ({
  count,
  actions,
  onClearSelection,
  className
}) => {
  return (
    <div className={cn(
      "flex items-center gap-2 px-4 py-2 border-b border-border/20",
      "bg-primary/10",
      className
    )}>
      <div className="flex items-center gap-2">
        <CheckCircle className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-primary">
          {count} selected
        </span>
      </div>

      <div className="flex items-center gap-2 ml-4">
        {actions.map((action) => (
          <Button
            key={action.id}
            variant="ghost"
            size="sm"
            onClick={action.onClick}
          >
            {action.icon}
            {action.label}
          </Button>
        ))}
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={onClearSelection}
        className="ml-auto"
      >
        Cancel
      </Button>
    </div>
  );
};
```

**Usage:**
```tsx
{selectedRows.length > 0 && (
  <IQPanel.Selection
    count={selectedRows.length}
    actions={[
      { id: 'delete', label: 'Delete', icon: <Trash />, onClick: handleDelete },
      { id: 'export', label: 'Export', icon: <Download />, onClick: handleExport }
    ]}
    onClearSelection={() => setSelectedRows([])}
  />
)}
```

---

## Complete Usage Examples

### Example 1: Users Page (Full Featured)

```tsx
export function UsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const { data: users } = useFetchUsers();

  return (
    <IQPanel>
      {/* Optional: Header section */}
      <IQPanel.Header
        title="Users"
        icon={<Users className="h-5 w-5" />}
      />

      {/* Selection mode toolbar (conditional) */}
      {selectedRows.length > 0 && (
        <IQPanel.Selection
          count={selectedRows.length}
          actions={[
            { id: 'delete', label: 'Delete', onClick: handleDelete },
            { id: 'export', label: 'Export', onClick: handleExport }
          ]}
          onClearSelection={() => setSelectedRows([])}
        />
      )}

      {/* Toolbar with search, filters, actions */}
      <IQPanel.Toolbar>
        <IQPanel.Toolbar.Search
          placeholder="Search users..."
          value={searchQuery}
          onChange={setSearchQuery}
          width="50%"
        />

        <IQPanel.Toolbar.Filters>
          <StatusFilter />
          <RoleFilter />
        </IQPanel.Toolbar.Filters>

        <IQPanel.Toolbar.Actions>
          <Button onClick={() => setShowInvite(true)}>
            <Mail className="h-3 w-3 mr-2" />
            Invite
          </Button>
          <Button onClick={() => setShowAdd(true)}>
            <Plus className="h-3 w-3 mr-2" />
            Add User
          </Button>
        </IQPanel.Toolbar.Actions>
      </IQPanel.Toolbar>

      {/* Main content area */}
      <IQPanel.Content>
        <LinearTable
          data={users}
          columns={columns}
          selectedRows={selectedRows}
          onSelectionChange={setSelectedRows}
        />
      </IQPanel.Content>

      {/* Right sidebar for stats */}
      <IQPanel.Sidebar position="right" width="md" defaultOpen>
        <UserStats data={users} />
      </IQPanel.Sidebar>

      {/* Chat at bottom */}
      <IQPanel.Chat
        position="bottom"
        quickActions={[
          { id: 'summary', label: 'Summarize users' },
          { id: 'export', label: 'Export report' }
        ]}
        placeholder="Ask about users..."
      />
    </IQPanel>
  );
}
```

---

### Example 2: Simple Table Page (Minimal)

```tsx
export function DepartmentsPage() {
  const { data: departments } = useFetchDepartments();

  return (
    <IQPanel>
      <IQPanel.Toolbar>
        <IQPanel.Toolbar.Search
          placeholder="Search departments..."
          value={searchQuery}
          onChange={setSearchQuery}
        />

        <IQPanel.Toolbar.Actions>
          <Button onClick={handleAdd}>+ Add Department</Button>
        </IQPanel.Toolbar.Actions>
      </IQPanel.Toolbar>

      <IQPanel.Content>
        <LinearTable data={departments} columns={columns} />
      </IQPanel.Content>
    </IQPanel>
  );
}
```

---

### Example 3: Projects with Filters (Left Sidebar)

```tsx
export function ProjectsPage() {
  return (
    <IQPanel>
      <IQPanel.Toolbar>
        <IQPanel.Toolbar.Search
          placeholder="Search projects..."
          value={searchQuery}
          onChange={setSearchQuery}
          width="40%"
        />

        <IQPanel.Toolbar.Actions>
          <Button>Export</Button>
          <Button onClick={handleNew}>+ New Project</Button>
        </IQPanel.Toolbar.Actions>
      </IQPanel.Toolbar>

      {/* Left sidebar for complex filters */}
      <IQPanel.Sidebar position="left" width="sm">
        <ProjectFilters />
      </IQPanel.Sidebar>

      <IQPanel.Content>
        <ProjectList />
      </IQPanel.Content>

      {/* Right sidebar for project details */}
      <IQPanel.Sidebar position="right" width="md">
        {selectedProject && <ProjectDetails project={selectedProject} />}
      </IQPanel.Sidebar>

      {/* Chat in sidebar mode */}
      <IQPanel.Chat
        position="sidebar-right"
        messages={chatMessages}
        onSendMessage={handleChat}
      />
    </IQPanel>
  );
}
```

---

## Migration Strategy

### Phase 1: Create New Components (Week 1)

**Tasks:**
- [ ] Create `iq-panel-v2` folder
- [ ] Implement compound components
- [ ] Add TypeScript types
- [ ] Write Storybook stories
- [ ] Export from design-system

**Result:** New components ready, old IQPanel unchanged

---

### Phase 2: Migrate Pilot Page (Week 2)

**Pick:** Users page (good complexity, has all features)

**Steps:**
1. Keep old UsersIQView as backup
2. Create UsersIQViewV2 with new components
3. Switch route to use V2
4. Test thoroughly
5. Get feedback

**Result:** One page on new architecture

---

### Phase 3: Migrate Remaining Pages (Weeks 3-6)

**Order (simplest → complex):**
1. Departments (simple table)
2. Business Roles (simple with filters)
3. Platform Roles (medium complexity)
4. Workspaces (medium)
5. Projects (complex with left/right sidebars)
6. Workflows (complex with chat)
7. Approvals (complex)

**Per page:**
- Create new version
- Test in dev
- Switch production
- Monitor for issues
- Remove old version after 1 week

---

### Phase 4: Deprecate Old Components (Week 7)

**Tasks:**
- [ ] Mark IQPanelView as deprecated
- [ ] Add console warnings
- [ ] Update documentation
- [ ] Add migration guide
- [ ] Remove after 2 weeks grace period

---

## Backward Compatibility

### Old Code Still Works

```tsx
// OLD: This continues to work
<IQPanelView
  quickActions={[...]}
  sidebarTabs={[...]}
  showChat={true}
>
  <Alert>Info</Alert>
  <Table />
</IQPanelView>
```

### New Code More Explicit

```tsx
// NEW: More semantic and configurable
<IQPanel>
  <IQPanel.Toolbar>
    <IQPanel.Toolbar.Search />
    <IQPanel.Toolbar.Actions />
  </IQPanel.Toolbar>

  <IQPanel.Content>
    <Table />
  </IQPanel.Content>

  <IQPanel.Chat position="bottom" />
</IQPanel>
```

### Both Import Paths Work

```tsx
// Old import still works
import { IQPanelView } from '@synteraiq/design-system';

// New import
import { IQPanel } from '@synteraiq/design-system';
```

---

## Success Metrics

### Before Migration (Current)
- 15 pages using IQPanelView
- Inconsistent toolbar patterns
- Chat overlap issues
- Manual search/filter implementation per page

### After Migration (Target)
- All pages on IQPanel v2
- Standardized toolbar across app
- No chat overlap
- Consistent search/filter UX
- 50% less boilerplate code per page

---

## Next Steps

1. **Review & Approve** this architecture
2. **Create prototype** of IQPanel v2 components
3. **Build Storybook** examples
4. **Migrate Users page** as pilot
5. **Gather feedback** and iterate
6. **Roll out** to remaining pages

---

## Questions to Finalize

1. ✅ Chat configurable? **YES - position prop**
2. ✅ Everything configurable? **YES - compound components**
3. ✅ Page-by-page migration? **YES - backward compatible**
4. ⏳ Start with Users page? **Need confirmation**
5. ⏳ Timeline acceptable (7 weeks)? **Need confirmation**

**Ready to start implementation?**
