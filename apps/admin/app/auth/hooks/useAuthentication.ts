import { useCallback } from 'react';
import { useMutateQuickLogin } from '@/src/features/auth/api/useMutateQuickLogin';
import { authService } from '@/src/services/auth-service';
import { 
  QuickLoginResponse, 
  UserInfo, 
  AuthResponse 
} from '@/src/features/auth/model/types';

export const useAuthentication = () => {
  const quickLoginMutation = useMutateQuickLogin();


  const loginWithTestToken = useCallback(async (email: string = 'test@example.com'): Promise<AuthResponse> => {
    try {
      console.log('Getting test token for:', email);

      const data: QuickLoginResponse = await quickLoginMutation.mutateAsync({ email });
      console.log('Test token response data:', data);

      // Set the token using authService
      authService.setToken(data.access_token);

      // Convert backend flat format to frontend format
      const user: UserInfo = {
        user_id: data.user_id,
        email: data.email,
        first_name: 'Test',  // Backend doesn't send these in quick-login
        last_name: 'User',   // Backend doesn't send these in quick-login
        account_id: data.account_id,
        account_slug: data.account_slug,
        account_name: 'Example Corporation',
        workspace_id: data.workspace_id || null,  // Backend might not send this
        workspace_slug: data.workspace_slug || null,  // Backend might not send this
        status: 'ACTIVE',
        roles: ['user']
      };

      const authResponse: AuthResponse = {
        success: true,
        access_token: data.access_token,
        token_type: data.token_type || 'bearer',
        user: user,
        account: {
          id: data.account_id,
          slug: data.account_slug,
          name: data.account_name || 'Example Corporation'
        },
        workspace: {
          id: data.workspace_id,
          slug: data.workspace_slug,
          name: data.workspace_name || 'Default Workspace'
        },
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