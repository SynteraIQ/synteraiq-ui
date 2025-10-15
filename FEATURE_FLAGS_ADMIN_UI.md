# Feature Flags Admin UI

## Overview

A beautiful, modern admin interface for managing feature flags in the SynteraIQ platform. This UI provides real-time control over system features with comprehensive audit logging and cache management.

## Features

### 🎯 Core Functionality

- **Real-time Feature Control**: Toggle features on/off with immediate effect
- **Category Organization**: Features organized by:
  - 🔔 Notifications (Email, Slack, SMS)
  - 🧠 AI Features (RAG, Autofill, Insights, Vector Search)
  - ⚡ IQ Modules (Knowledge, CapEx, Field)
  - 🔄 Workflows (Multi-level approvals, Auto-approvals, Templates)
  - 🛡️ Security (2FA, SSO, Audit Logging)
  - ⚙️ Advanced (API Access, Data Export, Custom Workflows, Analytics)
  
- **Search & Filter**: Quickly find specific flags
- **Audit Trail**: Complete change history with reasons
- **Cache Management**: Invalidate Redis cache for immediate updates
- **Confirmation Dialogs**: Prevent accidental changes

### 🎨 UI/UX Features

- **Modern Design**: Built with Tailwind CSS and shadcn/ui components
- **Responsive**: Works seamlessly on desktop, tablet, and mobile
- **Dark Mode Support**: Automatic theme adaptation
- **Real-time Updates**: React Query for automatic data refreshing
- **Loading States**: Skeleton loaders for better UX
- **Toast Notifications**: Clear feedback for all actions
- **Accessible**: ARIA-compliant components

## File Structure

```
apps/admin/
├── app/[slug]/admin/feature-flags/
│   ├── page.tsx                          # Next.js page wrapper
│   └── views/
│       └── FeatureFlagsManagementView.tsx  # Main view component
│
└── src/features/admin/
    ├── api/
    │   ├── use-feature-flags.ts          # React Query hooks
    │   └── index.ts
    ├── model/
    │   ├── feature-flags-types.ts        # TypeScript types
    │   └── index.ts
    └── ui/
        ├── FeatureFlagCard.tsx           # Individual flag card
        ├── FeatureFlagAuditLog.tsx       # Audit log viewer
        └── index.ts
```

## Usage

### Accessing the Admin UI

1. **Navigate to Feature Flags**:
   ```
   /{account-slug}/admin/feature-flags
   ```

2. **Authentication**: You must be logged in as an admin user

### Managing Feature Flags

#### Toggle a Feature

1. Find the feature flag you want to toggle
2. Click the switch to enable/disable
3. A confirmation dialog will appear
4. Optionally add a reason for the change
5. Click "Confirm Enable/Disable"

The change takes effect immediately (within 5 minutes due to caching).

#### Search for Flags

Use the search bar at the top to filter by:
- Flag name
- Description

#### Filter by Category

Click on the category tabs to view only specific types of features:
- **All**: Show all features
- **Notifications**: Email, Slack, SMS
- **AI Features**: RAG, AI insights, etc.
- **IQ Modules**: KnowledgeIQ, CapExIQ, FieldIQ
- **Workflows**: Approval workflows
- **Security**: Authentication, SSO, audit
- **Advanced**: API, exports, analytics

#### Clear Cache

Click the "Clear Cache" button to:
- Invalidate Redis cache for all feature flags
- Force immediate propagation of changes
- Useful when you need instant updates

#### View Audit Log

The audit log at the bottom shows:
- What changed
- Who made the change
- When it happened
- Why it was changed (if reason provided)
- Old and new values

## API Hooks

### `useFetchAllFeatureFlags()`
Fetches all feature flags with their current states.

```tsx
import { useFetchAllFeatureFlags } from '@/src/features/admin/api/use-feature-flags';

const { data: flags, isLoading } = useFetchAllFeatureFlags();
// Returns: { enable_email_notifications: true, enable_rag_query: true, ... }
```

### `useFetchFeatureFlagsConfig()`
Fetches detailed configuration with categories.

```tsx
import { useFetchFeatureFlagsConfig } from '@/src/features/admin/api/use-feature-flags';

const { data: config } = useFetchFeatureFlagsConfig();
// Returns: { flags: {...}, metadata: {...}, categories: {...} }
```

### `useUpdateFeatureFlag()`
Updates or creates a feature flag override.

```tsx
import { useUpdateFeatureFlag } from '@/src/features/admin/api/use-feature-flags';

const updateFlag = useUpdateFeatureFlag();

await updateFlag.mutateAsync({
  flag_name: 'enable_email_notifications',
  enabled: true,
  description: 'Email notification system',
  reason: 'Enabling for production rollout'
});
```

### `useDeleteFeatureFlag()`
Deletes a feature flag override.

```tsx
import { useDeleteFeatureFlag } from '@/src/features/admin/api/use-feature-flags';

const deleteFlag = useDeleteFeatureFlag();

await deleteFlag.mutateAsync({
  flag_name: 'enable_email_notifications',
  reason: 'Removing override'
});
```

### `useFetchFeatureFlagAuditLog()`
Fetches the audit log.

```tsx
import { useFetchFeatureFlagAuditLog } from '@/src/features/admin/api/use-feature-flags';

const { data: logs } = useFetchFeatureFlagAuditLog({
  flag_name: 'enable_email_notifications', // Optional
  limit: 20
});
```

### `useInvalidateFeatureFlagsCache()`
Invalidates Redis cache.

```tsx
import { useInvalidateFeatureFlagsCache } from '@/src/features/admin/api/use-feature-flags';

const invalidateCache = useInvalidateFeatureFlagsCache();

await invalidateCache.mutateAsync(); // Invalidate all
// or
await invalidateCache.mutateAsync('enable_email_notifications'); // Specific flag
```

## Components

### `<FeatureFlagCard />`

Displays an individual feature flag with toggle control.

```tsx
import { FeatureFlagCard } from '@/src/features/admin/ui/FeatureFlagCard';

<FeatureFlagCard
  flag={{
    name: 'enable_email_notifications',
    enabled: true,
    category: 'notifications',
    description: 'Send email notifications',
    hasOverride: false,
  }}
  onToggle={async (name, enabled, reason) => {
    await updateFlag.mutateAsync({ flag_name: name, enabled, reason });
  }}
  isUpdating={updateFlag.isPending}
/>
```

**Props:**
- `flag`: FeatureFlagWithMeta - Flag data
- `onToggle`: (name, enabled, reason?) => Promise<void> - Toggle handler
- `isUpdating`: boolean - Loading state

### `<FeatureFlagAuditLogComponent />`

Displays the audit log with change history.

```tsx
import { FeatureFlagAuditLogComponent } from '@/src/features/admin/ui/FeatureFlagAuditLog';

<FeatureFlagAuditLogComponent
  logs={auditLogs || []}
  isLoading={isAuditLoading}
/>
```

**Props:**
- `logs`: FeatureFlagAuditLog[] - Audit log entries
- `isLoading`: boolean - Loading state

## TypeScript Types

### `FeatureFlag`
```typescript
interface FeatureFlag {
  id: string;
  flag_name: string;
  enabled: boolean;
  description?: string;
  scope_level: 'global' | 'account' | 'workspace';
  workspace_id?: string;
  account_id?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
  created_by?: string;
  updated_by?: string;
}
```

### `FeatureFlagUpdate`
```typescript
interface FeatureFlagUpdate {
  flag_name: string;
  enabled: boolean;
  workspace_id?: string;
  account_id?: string;
  description?: string;
  reason?: string;
}
```

### `FeatureFlagAuditLog`
```typescript
interface FeatureFlagAuditLog {
  id: string;
  feature_flag_id: string;
  flag_name: string;
  action: 'created' | 'updated' | 'deleted' | 'enabled' | 'disabled';
  old_value?: boolean;
  new_value?: boolean;
  workspace_id?: string;
  account_id?: string;
  changed_by?: string;
  changed_at: string;
  change_reason?: string;
  metadata?: Record<string, any>;
}
```

### `FeatureFlagWithMeta`
```typescript
interface FeatureFlagWithMeta {
  name: string;
  enabled: boolean;
  category: FeatureFlagCategory;
  description: string;
  hasOverride?: boolean;
  overrideLevel?: 'global' | 'account' | 'workspace';
}
```

## Architecture

### Data Flow

1. **Component Mount**: 
   - `FeatureFlagsManagementView` fetches all flags
   - Transforms data with metadata (descriptions, categories)
   - Displays in categorized cards

2. **User Toggles Flag**:
   - Card shows confirmation dialog
   - User can add a reason
   - `onToggle` handler calls `updateFlag.mutateAsync()`
   - API request to `/api/v1/admin/feature-flags`

3. **Backend Processing**:
   - Creates/updates database record
   - Invalidates Redis cache
   - Records in audit log
   - Returns updated flag

4. **UI Updates**:
   - React Query auto-refetches all flags
   - UI updates with new state
   - Toast notification shows success

### Caching Strategy

- **React Query**: 5-minute stale time, auto-refetch on window focus
- **Redis (Backend)**: 5-minute TTL for DB-backed flags
- **Manual Invalidation**: "Clear Cache" button forces refresh

### Permissions

Currently, the feature flags page is accessible to all authenticated users. You may want to add permission checks:

```tsx
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';

const { hasPermissions } = usePermissions();

// In your component
if (!hasPermissions([PERMISSIONS.ADMIN.MANAGE_FEATURE_FLAGS])) {
  return <AccessDenied />;
}
```

## Testing

### Manual Testing

1. **Start the backend**:
   ```bash
   cd /path/to/synteraiq-engine
   source venv/bin/activate
   python run_api_gateway.py
   ```

2. **Start the frontend**:
   ```bash
   cd /path/to/synteraiq-ui/apps/admin
   npm run dev
   ```

3. **Navigate to**:
   ```
   http://localhost:3000/{account-slug}/admin/feature-flags
   ```

4. **Test scenarios**:
   - Toggle various flags on/off
   - Search for specific flags
   - Filter by category
   - Add reasons when toggling
   - Check audit log updates
   - Clear cache and verify updates

### Backend API Testing

Use the test script in the backend:

```bash
cd /path/to/synteraiq-engine
./test_feature_flags.sh
```

## Customization

### Adding New Feature Flags

1. **Backend**: Add to `FeatureFlagName` enum in `core_platform/configuration/feature_flags.py`

2. **Frontend**: Add to `FLAG_DESCRIPTIONS` in `FeatureFlagsManagementView.tsx`:

```typescript
const FLAG_DESCRIPTIONS: Record<string, { category: FeatureFlagCategory; description: string }> = {
  // ... existing flags
  enable_new_feature: {
    category: 'ai_features',
    description: 'Your new feature description',
  },
};
```

### Styling

The UI uses:
- **Tailwind CSS**: For utility classes
- **shadcn/ui**: For component library
- **Lucide Icons**: For icons

Customize colors in `tailwind.config.js`:

```js
theme: {
  extend: {
    colors: {
      // Your custom colors
    }
  }
}
```

## Troubleshooting

### Changes Not Appearing

**Problem**: Toggled a flag but the backend doesn't reflect it

**Solutions**:
1. Click "Clear Cache" button
2. Wait up to 5 minutes for cache TTL
3. Check browser console for API errors
4. Verify backend is running and healthy

### Audit Log Empty

**Problem**: No entries in the audit log

**Solutions**:
1. Make a change to a flag (creates audit entry)
2. Check database: `SELECT * FROM feature_flags_audit_log;`
3. Verify backend migration ran: `alembic current`

### Permission Denied

**Problem**: Can't access the page

**Solutions**:
1. Ensure you're logged in
2. Check your user role
3. Add admin permissions if needed
4. Review middleware/auth configuration

## Best Practices

1. **Always Add Reasons**: When toggling important flags, add a reason for audit trail
2. **Test in Staging**: Toggle flags in a staging environment first
3. **Monitor Audit Log**: Regularly review who changed what
4. **Clear Cache Sparingly**: Only when you need immediate updates
5. **Document Changes**: Keep external documentation of flag changes for important features

## Future Enhancements

- [ ] Workspace/Account-level overrides UI
- [ ] Scheduled flag toggles
- [ ] A/B testing support
- [ ] Flag dependency management
- [ ] Rollback capability
- [ ] Export audit logs to CSV
- [ ] Email notifications on flag changes
- [ ] Bulk flag operations
- [ ] Flag usage analytics

## Related Documentation

- Backend Implementation: `/Users/bindu/repos/synteraiq-engine/FEATURE_FLAGS_COMPLETE.md`
- API Documentation: `/Users/bindu/repos/synteraiq-engine/core_platform/configuration/FEATURE_FLAGS_README.md`
- Testing Guide: `/Users/bindu/repos/synteraiq-engine/FEATURE_FLAGS_QUICKSTART.md`

## Support

For issues or questions:
1. Check the backend logs: `tail -f /var/log/synteraiq.log`
2. Check browser console for frontend errors
3. Review the test script results
4. Consult the team documentation

---

**Built with ❤️ using Next.js, React Query, Tailwind CSS, and shadcn/ui**

