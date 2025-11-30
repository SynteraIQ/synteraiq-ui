'use client';

import { HeaderV2 } from '@synteraiq/design-system';
import { NotificationPreferencesForm } from '@/src/features/platform/notifications/ui/NotificationPreferencesForm';

export default function NotificationSettingsPage() {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <HeaderV2
        title="Notification Settings"
        subtitle="Manage how you receive notifications"
        compact
      />
      <div className="max-w-2xl">
        <NotificationPreferencesForm />
      </div>
    </div>
  );
}
