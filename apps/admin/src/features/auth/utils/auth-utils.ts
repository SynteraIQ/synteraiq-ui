import { authStorage } from '@/src/features/auth/utils/auth-storage';
import { fetchAuthMe, mutateLogin, mutateLogout, mutateRefreshToken } from '@/src/features/auth/api/auth-api';
import { fromAuthMeToUser } from '@/src/features/auth/model/mappers';
import { User } from '@/src/features/auth/model/types';


export const getAccessToken = () => {
    return authStorage.getAccessToken();
}

export const login = async (email: string, password: string): Promise<User | null> => {
    try {
        const response = await mutateLogin({ email, password });

        if (!response || !response.access_token) {
            return null;
        }

        authStorage.setRefreshToken(response.refresh_token);
        authStorage.setAccessToken(response.access_token);

        // If login response includes user data, use it directly
        if (response.user && response.account) {
            const user: User = {
                user_id: response.user.id,
                email: response.user.email,
                first_name: response.user.first_name,
                last_name: response.user.last_name,
                account_id: response.account.id,
                account_slug: response.account.slug,
                account_name: response.account.name,
                account_status: response.account.status as 'trial' | 'active' | 'suspended',
                workspace_id: response.workspace?.id,
                roles: response.user.roles,
                permissions: response.user.permissions,
            };
            authStorage.setCachedUser(user);
            return user;
        }

        // Fallback to fetching from /auth/me if login doesn't return user data
        const authMe = await fetchAuthMe();
        return fromAuthMeToUser(authMe);
    } catch (error) {
        console.error('Login error:', error);
    }

    return null;
}

export const clear = () => {
    authStorage.clearAll();
}

export const logout = async (): Promise<void> => {
    clear();
    try {
        // Call logout endpoint if available
        await mutateLogout();
    } catch (error) {
        console.error('Logout error:', error);
    }

}

export const getRefreshToken = () => {
    return authStorage.getRefreshToken();
}

export const getCachedUser = () => {
    return authStorage.getCachedUser();
}

export const refreshAuth = async (optionalRefreshToken?: string): Promise<User | null> => {
    try {
        const refreshToken = optionalRefreshToken || getRefreshToken();
        if (!refreshToken) {
            throw new Error('Refresh token not found');
        }

        // Refresh the access token
        const newAccessToken = await mutateRefreshToken({ refresh_token: refreshToken });
        console.log('New access token:', newAccessToken);
        if (!newAccessToken) {
            throw new Error('Refresh token failed');
        }
        // Set the new access token
        authStorage.setAccessToken(newAccessToken.access_token);

        // Fetch the user from the API using the new access token
        const authMeResponse = await fetchAuthMe();
        if (!authMeResponse) {
            throw new Error('Failed to fetch auth me');
        }
        console.log('AuthMe response:', authMeResponse);

        // Set the updatedUser
        return fromAuthMeToUser(authMeResponse);
    } catch (error) {
        console.error('Refresh token error:', error);
        return null;
    }
}