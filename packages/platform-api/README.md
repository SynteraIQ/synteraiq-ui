# @synteraiq/platform-api

Shared API clients and types for SynteraIQ platform apps (admin, workspace, etc.)

## Usage

### Basic Setup

```typescript
import { createFetchClient, createWorkspaceAppsClient } from '@synteraiq/platform-api';

// Create a fetch client with your config
const fetchClient = createFetchClient({
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  // Optional: for token-based auth
  getAuthToken: () => localStorage.getItem('token'),
  // Optional: handle auth errors
  onAuthError: () => {
    // Redirect to login, etc.
  },
});

// Create workspace apps client
const workspaceApps = createWorkspaceAppsClient(fetchClient);

// Use it
const apps = await workspaceApps.listWorkspaceApps();
await workspaceApps.enableApp('highlevel');
```

### With Cookie-Based Auth (Simpler)

```typescript
import { createFetchClient, createWorkspaceAppsClient } from '@synteraiq/platform-api';

// Cookie-based auth (cookies sent automatically)
const fetchClient = createFetchClient({
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  // No getAuthToken needed - cookies are sent with credentials: 'include'
});

const workspaceApps = createWorkspaceAppsClient(fetchClient);
```

## Exports

### Utilities
- `createFetchClient(config)` - Create a configured fetch client
- `createWorkspaceAppsClient(fetchClient)` - Create workspace apps API client

### Types
- `WorkspaceApp`
- `ListWorkspaceAppsResponse`
- `EnableAppRequest` / `EnableAppResponse`
- `DisableAppResponse`
- `HighLevelStatus`
- `HighLevelDeeplink` / `HighLevelDeeplinksResponse`

## Development

This package uses TypeScript source directly (no build step). Just import from the package.

