import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';

export interface UpdateNotificationPreferencesRequest {
  notifications_enabled?: boolean;
  email_enabled?: boolean;
  in_app_enabled?: boolean;
  teams_enabled?: boolean;
}

export const useMutateNotificationPreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (preferences: UpdateNotificationPreferencesRequest) => {
      const response = await fetchClient('/core/notifications/preferences', {
        method: 'PUT',
        body: JSON.stringify(preferences),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Failed to update preferences' }));
        throw new Error(error.detail || 'Failed to update notification preferences');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-preferences'] });
      toast.success('Notification preferences saved');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to save notification preferences');
    },
  });
};
