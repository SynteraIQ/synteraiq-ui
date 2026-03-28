'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  Switch,
  Label,
  Separator,
} from '@synteraiq/design-system';
import { Bell, Mail, MessageSquare, Loader2, RefreshCw } from 'lucide-react';
import { useFetchNotificationPreferences } from '../api/useFetchNotificationPreferences';
import { useMutateNotificationPreferences } from '../api/useMutateNotificationPreferences';
import { env } from '@/src/features/platform/common/config/env';

interface PreferenceToggleProps {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

function PreferenceToggle({
  id,
  label,
  description,
  icon,
  checked,
  onChange,
  disabled = false,
}: PreferenceToggleProps) {
  return (
    <div className="flex items-center justify-between py-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 text-muted-foreground">{icon}</div>
        <div className="space-y-0.5">
          <Label htmlFor={id} className="text-sm font-medium cursor-pointer">
            {label}
          </Label>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
      />
    </div>
  );
}

export function NotificationPreferencesForm() {
  const { data: preferences, isLoading, error, refetch } = useFetchNotificationPreferences();
  const mutation = useMutateNotificationPreferences();

  // Local state for form
  const [formState, setFormState] = useState({
    notifications_enabled: true,
    email_enabled: true,
    in_app_enabled: true,
    teams_enabled: true,
  });

  const [hasChanges, setHasChanges] = useState(false);

  // Sync form state with fetched preferences
  useEffect(() => {
    if (preferences) {
      setFormState({
        notifications_enabled: preferences.notifications_enabled,
        email_enabled: preferences.email_enabled,
        in_app_enabled: preferences.in_app_enabled,
        teams_enabled: preferences.teams_enabled,
      });
      setHasChanges(false);
    }
  }, [preferences]);

  const handleChange = (key: keyof typeof formState, value: boolean) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    mutation.mutate(formState, {
      onSuccess: () => {
        setHasChanges(false);
      },
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-12 text-center space-y-4">
          <p className="text-destructive">Failed to load notification preferences</p>
          <p className="text-sm text-muted-foreground">{error.message}</p>
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const channelsDisabled = !formState.notifications_enabled;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification Settings</CardTitle>
        <CardDescription>
          Control how and where you receive notifications
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Master Toggle */}
        <div className="rounded-lg border bg-muted/50 p-4">
          <PreferenceToggle
            id="notifications_enabled"
            label="Enable Notifications"
            description="Master switch for all notifications. Turn off to disable all notifications."
            icon={<Bell className="h-5 w-5" />}
            checked={formState.notifications_enabled}
            onChange={(checked) => handleChange('notifications_enabled', checked)}
          />
        </div>

        <Separator />

        {/* Channel Toggles */}
        <div className="space-y-1">
          <h3 className="text-sm font-medium">Notification Channels</h3>
          <p className="text-sm text-muted-foreground">
            Choose which channels to receive notifications on
          </p>
        </div>

        <div className="space-y-2 divide-y">
          <PreferenceToggle
            id="email_enabled"
            label="Email Notifications"
            description="Receive notifications via email"
            icon={<Mail className="h-5 w-5" />}
            checked={formState.email_enabled}
            onChange={(checked) => handleChange('email_enabled', checked)}
            disabled={channelsDisabled}
          />

          {env.NOTIFICATION_IN_APP_ENABLED ? (
            <PreferenceToggle
              id="in_app_enabled"
              label="In-App Notifications"
              description="Show notifications in the notification bell"
              icon={<Bell className="h-5 w-5" />}
              checked={formState.in_app_enabled}
              onChange={(checked) => handleChange('in_app_enabled', checked)}
              disabled={channelsDisabled}
            />
          ) : (
            <p className="py-4 text-sm text-muted-foreground">
              In-app notifications are disabled in this application (no bell or inbox). Email and
              other channels still apply.
            </p>
          )}

          <PreferenceToggle
            id="teams_enabled"
            label="Microsoft Teams"
            description="Send notifications to Microsoft Teams"
            icon={<MessageSquare className="h-5 w-5" />}
            checked={formState.teams_enabled}
            onChange={(checked) => handleChange('teams_enabled', checked)}
            disabled={channelsDisabled}
          />
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <Button
            onClick={handleSave}
            disabled={!hasChanges || mutation.isPending}
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Preferences'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
