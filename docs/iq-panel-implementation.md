# IQPanel Component Documentation

## Overview

The IQPanel is a sophisticated multi-view panel component designed to provide an integrated AI-powered interface with flexible navigation, quick actions, and contextual sidebars. 

It combines a main content area with an AI chat sidebar, enabling seamless interaction between structured views and conversational AI.

## Architecture

### Core Components

The IQPanel system consists of several key components working together:

1. **IQPanel** - The main component that renders the panel structure
2. **IQPanelProvider** - Context provider managing panel state and actions
3. **IQPanelWrapper** - Application-specific wrapper for routing and API integration
4. **IQPanelView** - Individual view components within the panel

### Component Hierarchy

```
IQPanelWrapper (App-level)
  └── IQPanelProvider (Design System)
      └── [Page-specific Provider] (e.g., ApprovalIQProvider)
          └── IQPanel
              ├── IQPanelMain (renders active view)
              └── IQPanelSidebar (AI chat & tabs)
```

## Implementation Guide

### Basic Setup

The IQPanel follows a two-provider pattern as demonstrated in the approvals page:

```tsx
// apps/admin/app/finance/capex/approvals/page.tsx
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { ApprovalIQProvider } from './ApprovalIQContext';

export default function ApprovalIQ() {
    const views: IQPanelViewType[] = [
        {
            id: 'list-approvals',
            mainComponent: <ApprovalsListView />,
        },
        {
            id: 'approval-reason',
            mainComponent: <ApprovalReasonView />,
        },
    ];

    return (
        <IQPanelWrapper>
            <ApprovalIQProvider>
                <IQPanel views={views} />
            </ApprovalIQProvider>
        </IQPanelWrapper>
    );
}
```

### Provider Pattern

#### 1. IQPanelWrapper
The `IQPanelWrapper` handles application-specific concerns:
- Chat API integration via `handleFetch`
- Navigation routing via `onNavigate`
- URL parameter handling for view switching

#### 2. Page-specific Provider (e.g., ApprovalIQProvider)
Custom providers manage domain-specific data sharing:
- Shared state between views
- Business logic coordination
- Data fetching and caching

### Defining Views

Each view is defined with a unique ID and component:

```tsx
const views: IQPanelViewType[] = [
    {
        id: 'list-view',      // Unique identifier
        mainComponent: <ListView />,  // React component
    },
    {
        id: 'detail-view',
        mainComponent: <DetailView />,
    },
];
```

### View Components

Views should use the `IQPanelView` component wrapper to configure panel behavior:

```tsx
import { IQPanelView, useIqPanel } from '@synteraiq/design-system';

export const ApprovalsListView = () => {
    const { updateActiveView, SidebarButton } = useIqPanel();

    return (
        <IQPanelView
            inputPlaceholder="Ask about approvals..."
            quickActions={[/* ... */]}
            isSidebarOpen={false} // open by default or not
            sidebarTabs={[/* ... */]}
        >
            {/* View content */}
        </IQPanelView>
    );
};
```

## Quick Actions

Quick actions provide shortcuts for common tasks. They support multiple action types:

### Action Types

#### 1. Chat Action (Default)
Sends a message to the AI chat when no specific action is defined:

```tsx
{
    id: 'analyze',
    label: '📊 Analyze trends',
    userPrompt: 'Analyze the current approval trends',
    // No href, viewHref, onClick, or mockResponse - defaults to chat
}
```

#### 2. View Navigation (viewHref)
Switches to a different view within the same panel:

```tsx
{
    id: 'show-details',
    label: '📋 Show details',
    userPrompt: 'Show approval details',
    viewHref: 'approval-reason'  // Navigate to approval-reason view
}
```

#### 3. Page Navigation (href)
Navigates to a different page, optionally with view parameters:

```tsx
{
    id: 'create-proposal',
    label: '📝 Create proposal',
    userPrompt: 'Create a new proposal',
    href: '/finance/capex/proposals?view=create-proposal&type=new'
}
```

#### 4. Custom Handler (onClick)
Executes custom logic:

```tsx
{
    id: 'refresh',
    label: '🔄 Refresh data',
    userPrompt: 'Refresh the data',
    onClick: () => {
        refetchData();
        toast.success('Data refreshed');
    }
}
```

#### 5. Mock Response
For demos or testing, displays a predefined response:

```tsx
{
    id: 'demo-action',
    label: '🎭 Demo action',
    userPrompt: 'Show demo response',
    mockResponse: 'This is a mock response for demonstration purposes.'
}
```

## Navigation System

### URL-based View Navigation

The panel supports URL parameters for view navigation:

```
/finance/capex/approvals?view=approval-reason&approvalId=123&action=hold
```

This allows:
- Direct linking to specific views
- Passing parameters between views
- Browser history support

### Programmatic Navigation

Use the `updateActiveView` function from `useIqPanel`:

```tsx
const { updateActiveView } = useIqPanel();

// Switch view with parameters
updateActiveView('approval-reason', {
    approvalId: approval.id,
    action: 'hold'
});
```

### Cross-Panel Navigation

Navigate to another panel page and activate a specific view:

```tsx
// Via quick action
{
    href: '/finance/capex/proposals?view=create-proposal'
}

// Via router
router.push('/finance/capex/proposals?view=create-proposal');
```

## Sidebar Management

### Sidebar Tabs

Define multiple sidebar tabs for different contexts:

```tsx
sidebarTabs={[
    { 
        id: 'insights', 
        label: 'Insights', 
        component: <InsightsPanel /> 
    },
    { 
        id: 'details', 
        label: 'Details', 
        component: <DetailsPanel /> 
    },
]}
```

### Sidebar Control

Control sidebar visibility and behavior:

```tsx
const { 
    setIsSidebarOpen, 
    setActiveSidebarTabById,
    SidebarButton 
} = useIqPanel();

// Toggle sidebar
setIsSidebarOpen(true);

// Switch active tab
setActiveSidebarTabById('details');
```

## Context Hooks

### useIqPanel Hook

Access panel state and actions:

```tsx
const {
    // State
    activeViewId,
    activeView,
    viewProps,
    quickActions,
    sidebarTabs,
    isSidebarOpen,
    isShowingChat,
    
    // Actions
    updateActiveView,
    setQuickActions,
    setSidebarTabs,
    setIsSidebarOpen,
    setIsShowingChat,
    handleActionExecution,
    
    // Components
    SidebarButton
} = useIqPanel();
```

## Best Practices

### 1. Provider Organization
- Use `IQPanelWrapper` at the page root for routing
- Add domain-specific providers for shared state
- Keep providers focused and single-purpose

### 2. View Design
- Keep views self-contained when possible
- Use the page provider for cross-view communication
- Configure view-specific quick actions and sidebars

### 3. Navigation Patterns
- Use `viewHref` for same-panel navigation
- Use `href` with view params for cross-panel navigation
- Preserve context with URL parameters

### 4. Quick Actions
- Provide clear, action-oriented labels
- Include relevant emojis for visual recognition
- Group related actions logically

### 5. Performance
- Lazy load heavy view components
- Memoize expensive computations
- Use React Query for data fetching

## Example Implementation

Here's a complete example of implementing a feature with IQPanel:

```tsx
// Page component
export default function FeatureIQ() {
    const views: IQPanelViewType[] = [
        { id: 'list', mainComponent: <ListView /> },
        { id: 'create', mainComponent: <CreateView /> },
        { id: 'edit', mainComponent: <EditView /> },
    ];

    return (
        <IQPanelWrapper>
            <FeatureProvider>
                <IQPanel views={views} />
            </FeatureProvider>
        </IQPanelWrapper>
    );
}

// View component
export const ListView = () => {
    const { items, selectedItem } = useFeature();
    const { updateActiveView } = useIqPanel();

    return (
        <IQPanelView
            inputPlaceholder="Ask about items..."
            quickActions={[
                {
                    id: 'create',
                    label: '➕ Create new',
                    userPrompt: 'Create a new item',
                    viewHref: 'create'
                },
                {
                    id: 'analyze',
                    label: '📊 Analyze',
                    userPrompt: 'Analyze the current items'
                }
            ]}
        >
            <ItemList 
                items={items}
                onEdit={(item) => updateActiveView('edit', { itemId: item.id })}
            />
        </IQPanelView>
    );
};
```

## TypeScript Types

### Core Types

```typescript
interface IQPanelViewType {
    id: string;
    mainComponent: React.ReactNode;
}

interface IQPanelAction {
    id: string;
    label: string;
    userPrompt: string;
    viewHref?: string;      // Navigate to view in same panel
    href?: string;          // Navigate to different page
    mockResponse?: string;  // Mock AI response
    onClick?: () => void;   // Custom handler
}

interface IQPanelSidebarTab {
    id: string;
    label: string;
    component: React.ReactNode;
}
```

## Troubleshooting

### Common Issues

1. **View not updating**: Ensure view ID matches exactly
2. **Navigation not working**: Check IQPanelWrapper is properly configured
3. **Quick actions not appearing**: Verify IQPanelView wrapper is used
4. **Sidebar not toggling**: Confirm useIqPanel is within provider context

### Debug Tips

- Check browser console for navigation logs
- Verify URL parameters are correctly formatted
- Ensure providers are in correct hierarchy
- Validate view IDs are unique