import { authStorage } from '@/src/features/shared/auth/utils/auth-storage';
import { fetchAuthMe, mutateLogin, mutateLogout, mutateRefreshToken } from '@/src/features/shared/auth/api/auth-api';
import { fromAuthMeToUser, fromLoginResponseToUser } from '@/src/features/shared/auth/model/mappers';
import { User } from '@/src/features/shared/auth/model/types';
import { fetchClient } from '@/src/shared/utils/api-client';

// Re-export fetchAuthMe for use in AuthContext
export { fetchAuthMe };

export const getAccessToken = () => {
    return authStorage.getAccessToken();
}

export const setAccessToken = (accessToken: string) => {
    authStorage.setAccessToken(accessToken);
}

export const setCachedUser = (user: User) => {
    authStorage.setCachedUser(user);
}

export const setRefreshToken = (refreshToken: string) => {
    authStorage.setRefreshToken(refreshToken);
}

export const login = async (email: string, password: string): Promise<{ user: User | null; iqModules?: any } | null> => {
    try {
        const response = await mutateLogin({ email, password });

        if (!response || !response.access_token) {
            throw new Error('Invalid response from server - no access token received');
        }

        setRefreshToken(response.refresh_token);
        setAccessToken(response.access_token);

        // Store IQ modules if present
        if (response.iq_modules) {
            authStorage.setIQModules(response.iq_modules);
            console.log('IQ Modules stored:', response.iq_modules.modules?.length, 'modules');
        } else {
            // Fetch IQ modules catalog after login
            try {
                const iqResp = await fetchClient('/auth/iq-modules');
                if (iqResp.ok) {
                    const iqJson = await iqResp.json();
                    const iqModules = iqJson?.data ?? iqJson; // handler may wrap in { data }
                    authStorage.setIQModules(iqModules);
                }
            } catch (e) {
                console.warn('Failed to fetch IQ modules after login');
            }
        }

        // If login response includes user data, use it directly
        if (response.user && response.account) {
            const user = fromLoginResponseToUser(response);
            console.log('User - login:', JSON.stringify(user));
            return { user, iqModules: response.iq_modules };
        }

        // Fallback to fetching from /auth/me if login doesn't return user data
        const authMe = await fetchAuthMe();
        console.log('User - auth me:', JSON.stringify(authMe));
        return { user: fromAuthMeToUser(authMe), iqModules: response.iq_modules };
    } catch (error) {
        console.error('Login error:', error);
        // Re-throw the error so it can be handled by the caller
        throw error;
    }
}

export const clear = () => {
    authStorage.clearAll();
}

/**
 * Azure authentication function - follows the same pattern as login()
 * This should be called when Azure user is authenticated and we have backend tokens
 */
export const authenticateAzureUser = async (backendResponse: any): Promise<{ user: User | null; iqModules?: any } | null> => {
    try {
        console.log('[Auth Utils] Starting Azure user authentication...');
        
        // 1. Check if we have tokens (same validation as login)
        if (!backendResponse || !backendResponse.access_token) {
            console.error('[Auth Utils] No access token in Azure backend response');
            return null;
        }

        // 2. Store tokens (same as login function)
        setRefreshToken(backendResponse.refresh_token);
        setAccessToken(backendResponse.access_token);
        console.log('[Auth Utils] Azure tokens stored');

        // 3. Store IQ modules if present (same as login function)
        if (backendResponse.iq_modules) {
            authStorage.setIQModules(backendResponse.iq_modules);
            console.log('[Auth Utils] IQ Modules stored:', backendResponse.iq_modules.modules?.length, 'modules');
        } else {
            // Fetch IQ modules catalog after authentication (same as login function)
            try {
                const iqResp = await fetchClient('/auth/iq-modules');
                if (iqResp.ok) {
                    const iqJson = await iqResp.json();
                    const iqModules = iqJson?.data ?? iqJson; // handler may wrap in { data }
                    authStorage.setIQModules(iqModules);
                    console.log('[Auth Utils] IQ Modules fetched and stored after Azure auth');
                }
            } catch (e) {
                console.warn('[Auth Utils] Failed to fetch IQ modules after Azure auth');
            }
        }

        // 4. Get complete user data by calling /auth/me (same as login function)
        // This ensures we have the most up-to-date user information
        const authMe = await fetchAuthMe();
        console.log('[Auth Utils] Auth me response:', JSON.stringify(authMe));
        
        // 5. Convert to User object using mapper (same as login function)
        const user = fromAuthMeToUser(authMe);
        console.log('[Auth Utils] Azure user authenticated:', JSON.stringify(user));
        
        // 6. Cache the user data (same as login function)
        setCachedUser(user);
        
        // 7. Set account slug cookie for routing
        if (user.account_slug) {
            document.cookie = `account_slug=${user.account_slug}; path=/; max-age=31536000`;
        }
        
        console.log('[Auth Utils] Azure user authentication completed successfully');
        return { user, iqModules: backendResponse.iq_modules };
        
    } catch (error) {
        console.error('[Auth Utils] Azure authentication error:', error);
        return null;
    }
}

export const getIQModules = () => {
    return authStorage.getIQModules();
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