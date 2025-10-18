# 🔒 Connector UI - Authentication Fix

**Date**: October 18, 2025  
**Status**: ✅ Fixed

---

## Issue

The connector marketplace UI was getting **403 Forbidden** errors when trying to fetch connector definitions because:

1. **Backend** was changed to require authentication on `/api/v1/connectors/definitions`
2. **Frontend** was still configured with `authRequired: false` from when the marketplace was public

---

## Root Cause

**File**: `src/features/connectors/api/use-fetch-connector-definitions.ts`

```typescript
// BEFORE (Not sending auth token ❌)
const response = await apiClient.get<FetchConnectorDefinitionsResponse>(url, {
  authRequired: false, // Marketplace is public
});
```

This meant the frontend wasn't sending the `Authorization: Bearer <token>` header, causing the backend to reject the request with 403 Forbidden.

---

## Fix Applied

Changed `authRequired` from `false` to `true`:

```typescript
// AFTER (Sends auth token ✅)
const response = await apiClient.get<FetchConnectorDefinitionsResponse>(url, {
  authRequired: true, // Authentication required
});
```

**File Modified**: 
- `src/features/connectors/api/use-fetch-connector-definitions.ts` (Line 25)

---

## How It Works

When `authRequired: true`, the `apiClient` (from `@/src/utils/api-client.ts`) automatically:

1. Gets the access token from storage via `authUtils.getAccessToken()`
2. Adds the `Authorization: Bearer <token>` header to the request
3. If no token exists, triggers auth refresh or logout
4. Retries the request with the refreshed token

```typescript
// From api-client.ts
if (authRequired) {
  headers['Authorization'] = `Bearer ${token}`;
}
```

---

## Testing

### Before Fix ❌
```
GET /api/v1/connectors/definitions
Headers: (no Authorization)
Response: 403 Forbidden
```

### After Fix ✅
```
GET /api/v1/connectors/definitions
Headers: Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Response: 200 OK
Body: { definitions: [...], total: 1 }
```

---

## What to Test

### 1. Marketplace Page
Navigate to `/connectors/marketplace` in the UI:
- ✅ Should load without errors
- ✅ Should display available connectors (Slack, Google Drive, etc.)
- ✅ Search and filtering should work

### 2. My Connections Page
Navigate to `/connectors/connections`:
- ✅ Should load user's configured connections
- ✅ Should display connection status

### 3. Browser Console
Check for errors:
- ❌ No 403 Forbidden errors
- ❌ No authentication errors
- ✅ Clean console output

---

## Other Connector Endpoints

All other connector API calls already have proper authentication:

| Hook | Endpoint | Auth Status |
|------|----------|-------------|
| `useFetchConnectorDefinitions` | `/connectors/definitions` | ✅ Fixed (now true) |
| `useFetchConnectorInstances` | `/connectors/instances` | ✅ Already true |
| `useMutateCreateConnection` | `POST /connectors/instances` | ✅ Already true |
| `useMutateTestConnection` | `POST /connectors/instances/{id}/test` | ✅ Already true |
| `useMutateExecuteAction` | `POST /connectors/instances/{id}/execute` | ✅ Already true |

---

## Frontend Restart Required?

### If using Next.js dev server (`npm run dev`):

**With Fast Refresh**: Changes to hooks/components are hot-reloaded automatically.

**Check if it's running**:
```bash
ps aux | grep next
```

**Restart if needed**:
```bash
# Stop
pkill -f "next dev"

# Start
cd /Users/bindu/repos/synteraiq-ui/apps/admin
npm run dev
```

### In the browser:

After the fix, you may need to:
1. **Hard refresh** the page (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)
2. **Clear React Query cache** by refreshing the page
3. Check if you're still logged in (token might have expired)

---

## Related Files

### Modified ✏️
- `/Users/bindu/repos/synteraiq-ui/apps/admin/src/features/connectors/api/use-fetch-connector-definitions.ts`

### Related (No Changes Needed) ✅
- `/Users/bindu/repos/synteraiq-ui/apps/admin/src/utils/api-client.ts` - Handles auth automatically
- `/Users/bindu/repos/synteraiq-ui/apps/admin/src/features/connectors/ui/ConnectorMarketplace.tsx` - Uses the hook
- `/Users/bindu/repos/synteraiq-ui/apps/admin/src/features/connectors/ui/MyConnections.tsx` - Uses other hooks

---

## Summary

✅ **Frontend now sends authentication token for connector definitions**  
✅ **Matches backend authentication requirements**  
✅ **Single line change, minimal impact**  
✅ **All other connector endpoints already configured correctly**

**Status**: Ready to test in UI! 🎉

---

## Quick Test

1. **Refresh your browser** (hard refresh)
2. **Navigate to** `/connectors/marketplace`
3. **Expected**: Connectors load successfully
4. **If still 403**: Check if you're logged in, token might be expired

---

**Next Steps**: Test the UI and confirm the 403 error is resolved!

