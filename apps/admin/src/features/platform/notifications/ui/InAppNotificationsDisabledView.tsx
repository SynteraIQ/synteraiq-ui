'use client';

import Link from 'next/link';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { HeaderV2, Button } from '@synteraiq/design-system';
import { BellOff, Settings } from 'lucide-react';

/**
 * Shown when NEXT_PUBLIC_NOTIFICATION_IN_APP_ENABLED is false (no NotificationProvider / bell).
 */
export function InAppNotificationsDisabledView() {
  const { slug } = useRequiredSlug();

  return (
    <div className="container mx-auto py-6 space-y-6 max-w-2xl">
      <HeaderV2
        title="Notifications"
        subtitle="In-app notification center"
        compact
      />
      <div className="rounded-lg border border-border bg-muted/30 p-8 text-center space-y-4">
        <div className="flex justify-center text-muted-foreground">
          <BellOff className="h-12 w-12" aria-hidden />
        </div>
        <p className="text-foreground font-medium">In-app notifications are turned off</p>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          The notification bell and inbox are hidden to reduce noise. You can still receive updates by
          email where configured.
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/${slug}/settings/notifications`} className="inline-flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Notification settings
          </Link>
        </Button>
      </div>
    </div>
  );
}
