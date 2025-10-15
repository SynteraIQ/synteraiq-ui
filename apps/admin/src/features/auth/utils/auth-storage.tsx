'use client';

import { User, IQModulesData } from '../model/types';
import { safeStorage } from '@/src/utils/local-storage';


// TODO - Move to server side cookies for better security

const ACCESS_TOKEN = 'access_token';
const REFRESH_TOKEN = 'refresh_token';
const USER = 'user';
const IQ_MODULES = 'iq_modules';


export const authStorage = {
    // Tokens
    setAccessToken(token: string, timeSeconds = 3600) {
        safeStorage.set(ACCESS_TOKEN, token, timeSeconds);
        
        // Also set as httpOnly cookie for middleware
        if (typeof document !== 'undefined') {
            const expiryDate = new Date(Date.now() + timeSeconds * 1000);
            document.cookie = `access_token=${token}; path=/; expires=${expiryDate.toUTCString()}; SameSite=Lax`;
        }
    },
    getAccessToken() {
        return safeStorage.get<string>(ACCESS_TOKEN);
    },
    removeAccessToken() {
        safeStorage.remove(ACCESS_TOKEN);
        
        // Also remove cookie
        if (typeof document !== 'undefined') {
            document.cookie = 'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        }
    },

    setRefreshToken(token: string) {
        safeStorage.set(REFRESH_TOKEN, token);
    },
    getRefreshToken() {
        return safeStorage.get<string>(REFRESH_TOKEN);
    },
    removeRefreshToken() {
        safeStorage.remove(REFRESH_TOKEN);
    },

    // User
    setCachedUser(user: User | null) {
        safeStorage.set(USER, user);
    },
    getCachedUser() {
        return safeStorage.get<User | null>(USER);
    },
    removeCachedUser() {
        safeStorage.remove(USER);
    },

    // IQ Modules
    setIQModules(modules: IQModulesData | null) {
        safeStorage.set(IQ_MODULES, modules);
    },
    getIQModules() {
        return safeStorage.get<IQModulesData | null>(IQ_MODULES);
    },
    removeIQModules() {
        safeStorage.remove(IQ_MODULES);
    },

    // Utils
    clearAll() {
        safeStorage.remove(ACCESS_TOKEN);
        safeStorage.remove(REFRESH_TOKEN);
        safeStorage.remove(USER);
        safeStorage.remove(IQ_MODULES);
        
        // Clear all auth-related cookies
        if (typeof document !== 'undefined') {
            document.cookie = 'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
            document.cookie = 'account_slug=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        }
        
        // Clear any stale navigation paths
        try {
            localStorage.removeItem('last_module_path');
            localStorage.removeItem('last_bu_slug');
            localStorage.removeItem('lastPath');
            localStorage.removeItem('lastWorkspaceSlug');
        } catch (e) {
            // Ignore localStorage errors
        }
    },
};