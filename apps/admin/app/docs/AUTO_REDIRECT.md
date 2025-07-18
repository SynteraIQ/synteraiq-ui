# Automatic Redirection Feature

## Overview

The automatic redirection feature automatically redirects users from the main dashboard (`/dashboard`) to the specific assistant dashboard when there's only one organization, one region, and one assistant in the system.

## How It Works

### Redirection Logic

The system checks the following conditions in sequence:

1. **Single Organization**: Checks if there's exactly one organization in the account
2. **Single Region**: Checks if the single organization has exactly one region
3. **Single Assistant**: Checks if the single region has exactly one assistant

If all conditions are met, the user is automatically redirected to:
```
/dashboard/{orgId}/regions/{regionId}/assistants/{assistantId}
```

### Implementation

The feature is implemented using a custom hook `useAutoRedirect` located at:
```
app/hooks/useAutoRedirect.ts
```

#### Usage

```typescript
import { useAutoRedirect } from '../hooks/useAutoRedirect';

export default function Dashboard() {
  const { isCheckingRedirect } = useAutoRedirect();

  // Show loading state while checking for redirect
  if (isCheckingRedirect) {
    return <LoadingSpinner />;
  }

  // Normal dashboard content
  return <DashboardContent />;
}
```

#### Hook Return Value

- `isCheckingRedirect`: Boolean indicating whether the hook is currently checking for redirection

## Benefits

1. **Improved UX**: Users with simple setups (single org/region/assistant) are taken directly to their assistant dashboard
2. **Reduced Navigation**: Eliminates unnecessary navigation steps for common scenarios
3. **Seamless Experience**: Users don't need to manually select from single-choice options

## Testing

### Test Scenario 1: Single Org/Region/Assistant

To test the redirection, modify the mock data in `context/OrgAssistantContext.tsx`:

```typescript
const mockOrganizations: Organization[] = [
  { id: 'org1', name: 'GMR Airports' },
];

const mockRegions: Region[] = [
  { id: 'region1', name: 'North Region', orgId: 'org1' },
];

const mockAssistants: Assistant[] = [
  { id: 'capex1', name: 'CapEx Assistant', role: 'Initiator', regionId: 'region1', status: 'Active' },
];
```

### Test Scenario 2: Multiple Options

To test normal dashboard behavior, use the commented alternative data in the context file.

## Edge Cases

1. **No Organizations**: Dashboard shows normally
2. **Multiple Organizations**: Dashboard shows normally
3. **Single Org, Multiple Regions**: Dashboard shows normally
4. **Single Org/Region, Multiple Assistants**: Dashboard shows normally
5. **No Assistants**: Dashboard shows normally

## Future Enhancements

1. **User Preference**: Allow users to disable automatic redirection
2. **Last Used**: Remember user's last selected assistant and redirect there
3. **Default Assistant**: Allow setting a default assistant for redirection
4. **Analytics**: Track redirection events for UX optimization 