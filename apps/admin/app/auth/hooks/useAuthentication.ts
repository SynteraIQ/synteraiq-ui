import { useCallback } from 'react';
import { useMutateQuickLogin } from '@/src/features/auth/api/useMutateQuickLogin';
import { authService, UserInfo, UserTier, AuthResponse } from '../../../lib/auth-service';
import { QuickLoginResponse } from '@/types/auth';

export const useAuthentication = () => {
  const quickLoginMutation = useMutateQuickLogin();


  const loginWithTestToken = useCallback(async (email: string = 'test@example.com'): Promise<AuthResponse> => {
    try {
      console.log('Getting test token for:', email);

      const data: QuickLoginResponse = await quickLoginMutation.mutateAsync({ email });
      console.log('Test token response data:', data);

      // Set the token using authService
      authService.setToken(data.access_token);

      // Convert backend user format to frontend format
      const user: UserInfo = {
        user_id: data.user.id,
        email: data.user.email,
        first_name: data.user.first_name || 'Test',
        last_name: data.user.last_name || 'User',
        tier: UserTier.TIER_2, // Default to tier 2 for full functionality
        account_id: data.account?.id,
        account_slug: data.account?.slug,
        workspace_id: data.workspace?.id,
        workspace_slug: data.workspace?.slug,
        roles: ['user']
      };

      const authResponse: AuthResponse = {
        success: true,
        access_token: data.access_token,
        token_type: data.token_type || 'bearer',
        user: user,
        account: data.account,
        workspace: data.workspace,
        roles: user.roles || ['user']
      };

      return authResponse;
    } catch (error) {
      console.error('Get test token error:', error);
      throw error;
    }
  }, [quickLoginMutation]);



  return {
    loginWithTestToken,
    isLoading: quickLoginMutation.isPending,
    error: quickLoginMutation.error?.message || null,
  };
};