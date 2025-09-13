import { fetchClient } from "@/src/utils/api-client";
import { useMutation } from "@tanstack/react-query";
import { RefreshTokenResponse } from "../model/types";

export const fetchAuthMe = async () => {
    const response = await fetchClient('/auth/me', {
        method: 'GET',
    });

    const data = await response.json();
    console.log("JSON AUTH ME", JSON.stringify(data));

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

    const data = await response.json();

    // Quick login response received
    if (!response.ok) {
        throw new Error(data?.detail || data?.message || 'Logout failed');
    }

    return true;
}

export const mutateRefreshToken = async ({ refresh_token }: { refresh_token: string }) => {
    const response = await fetchClient('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refresh_token }),
        authRequired: false,
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data?.detail || data?.message || 'Refresh token failed');
    }

    return data;
}

