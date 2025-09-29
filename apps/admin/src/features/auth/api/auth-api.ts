import { fetchClient } from "@/src/utils/api-client";
import { useMutation } from "@tanstack/react-query";
import { RefreshTokenResponse } from "../model/types";

export const fetchAuthMe = async () => {
    const response = await fetchClient('/auth/me', {
        method: 'GET',
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data?.detail || data?.message || 'Failed to fetch auth me');
    }

    return data;
}

export const mutateLogin = async ({ email, password }: { email: string; password: string }) => {
    const response = await fetchClient('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
        authRequired: false, // Quick login does not require auth
    });

    // Quick login response received
    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || errorData?.message || 'Login failed');
    }

    const data = await response.json();
    return data;
}

export const mutateLogout = async () => {
    const response = await fetchClient('/auth/logout', {
        method: 'POST',
        authRequired: false, // Logout should not require auth to avoid infinite loops
        logoutOnAuthError: false, // Don't trigger logout logic when logging out
    });

    if (!response.ok) {
        let errorMessage = 'Logout failed';
        try {
            const errorData = await response.json();
            errorMessage = errorData?.detail || errorData?.message || errorMessage;
        } catch {
            // If JSON parsing fails, use default error message
        }
        throw new Error(errorMessage);
    }

    return true;
}

export const mutateRefreshToken = async ({ refresh_token }: { refresh_token: string }) => {
    const response = await fetchClient('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refresh_token }),
        authRequired: false,
    });

    if (!response.ok) {
        let errorMessage = 'Refresh token failed';
        try {
            const errorData = await response.json();
            errorMessage = errorData?.detail || errorData?.message || errorMessage;
        } catch {
            // If JSON parsing fails, use default error message
        }
        throw new Error(errorMessage);
    }

    const data = await response.json();
    return data;
}

