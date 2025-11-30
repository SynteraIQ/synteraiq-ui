import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export interface NotificationPreferences {
  id: string;
  user_id: string;
  notifications_enabled: boolean;
  email_enabled: boolean;
  in_app_enabled: boolean;
  teams_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export const useFetchNotificationPreferences = () => {
  return useQuery<NotificationPreferences>({
    queryKey: ['notification-preferences'],
    queryFn: async () => {
      const response = await fetchClient('/core/notifications/preferences', {
        authRequired: true,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Failed to fetch preferences' }));
        throw new Error(error.detail || 'Failed to fetch notification preferences');
      }

      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
