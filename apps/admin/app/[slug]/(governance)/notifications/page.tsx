'use client';

import { env } from '@/src/features/platform/common/config/env';
import { InAppNotificationsDisabledView } from '@/src/features/platform/notifications/ui/InAppNotificationsDisabledView';
import { NotificationsInboxView } from '@/src/features/platform/notifications/ui/NotificationsInboxView';

export default function NotificationsPage() {
  if (!env.NOTIFICATION_IN_APP_ENABLED) {
    return <InAppNotificationsDisabledView />;
  }
  return <NotificationsInboxView />;
}