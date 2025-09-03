// Authentication Service
import { env } from '@/config/env';
import { authConfig, shouldUseAuthAPI } from '@/src/config/auth-config';

const API_BASE_URL = env.API_URL;

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  access_token: string;
  token_type: string;
  user: UserInfo;
  account?: any;
  workspace?: any;
  roles?: string[];
}

export interface UserInfo {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  tier: UserTier;
  account_id?: string;
  account_slug?: string;
  workspace_id?: string;
  workspace_slug?: string;
  roles: string[];
}

export enum UserTier {
  TIER_0 = 'tier_0',    // Individual user - user_id only
  TIER_1 = 'tier_1',    // Small teams - account_id, workspace_id
  TIER_2 = 'tier_2'     // Enterprise - account_id, workspace_id
}

export interface TierSetupData {
  tier: UserTier;
  account_name?: string;
  workspace_name?: string;
}

export class AuthService {
  private static instance: AuthService;
  private token: string | null = null;

  private constructor() {
    // Initialize token from localStorage
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  // Get current token
  public getToken(): string | null {
    // If token is not in memory but exists in localStorage, reload it
    if (!this.token && typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('auth_token');
      if (storedToken) {
        this.token = storedToken;
      }
    }
    return this.token;
  }

  // Set token
  public setToken(token: string): void {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  // Clear token
  public clearToken(): void {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  // Login with email/password
  public async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Login failed: ${response.statusText}`);
      }

      const data = await response.json();

      // Handle both nested and flat response formats
      const hasNestedUser = data.user && typeof data.user === 'object';
      
      if ((data.success || data.access_token) && data.access_token) {
        // Set the token
        this.setToken(data.access_token);

        // Convert backend user format to frontend format
        // Support both nested (data.user.id) and flat (data.user_id) formats
        const user: UserInfo = {
          user_id: hasNestedUser ? data.user.id : data.user_id,
          email: hasNestedUser ? data.user.email : data.email,
          first_name: hasNestedUser ? (data.user.first_name || 'User') : (data.first_name || 'User'),
          last_name: hasNestedUser ? (data.user.last_name || '') : (data.last_name || ''),
          tier: UserTier.TIER_2, // Default to tier 2 for full functionality
          account_id: data.account?.id || data.account_id,
          account_slug: data.account?.slug || data.account_slug,
          workspace_id: data.workspace?.id || data.workspace_id,
          workspace_slug: data.workspace?.slug || data.workspace_slug,
          roles: data.roles || ['user']
        };

        return {
          success: true,
          access_token: data.access_token,
          token_type: data.token_type || 'bearer',
          user: user,
          account: data.account || {
            id: data.account_id,
            slug: data.account_slug,
            name: data.account_name || 'Example Corporation'
          },
          workspace: data.workspace || {
            id: data.workspace_id,
            slug: data.workspace_slug,
            name: data.workspace_name || 'Default Workspace'
          },
          roles: data.roles || ['user']
        };
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Setup user tier (for new users or tier upgrades)
  public async setupTier(setupData: TierSetupData): Promise<AuthResponse> {
    try {
      if (!this.token) {
        throw new Error('No authentication token available');
      }

      const response = await fetch(`${API_BASE_URL}/auth/setup-tier`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to setup tier: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success && data.user) {
        // Convert backend user format to frontend format
        const user: UserInfo = {
          user_id: data.user.user_id || data.user.id,
          email: data.user.email,
          first_name: 'Test',
          last_name: 'User',
          tier: setupData.tier,
          account_id: data.user.account_id,
          account_slug: data.user.account_slug,
          workspace_id: data.user.workspace_id,
          workspace_slug: data.user.workspace_slug,
          roles: data.user.roles || ['user']
        };

        return {
          success: true,
          access_token: this.token!,
          token_type: 'bearer',
          user: user
        };
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Tier setup error:', error);
      throw error;
    }
  }

  // Login with OAuth provider
  public async loginWithOAuth(provider: 'google' | 'microsoft' | 'github' | 'gitlab' | 'bitbucket'): Promise<void> {
    const oauthUrl = `${API_BASE_URL}/oauth/${provider}`;
    window.location.href = oauthUrl;
  }


  // Get current user info - requires valid authentication
  public async getCurrentUser(): Promise<UserInfo> {
    // Check if auth API is disabled
    if (!shouldUseAuthAPI()) {
      throw new Error('Authentication API is disabled');
    }
    
    if (!this.token) {
      throw new Error('No authentication token available');
    }

    const cachedUser = localStorage.getItem('cached_user');
    console.log('Getting current user info...', cachedUser);
    if (cachedUser) {
      return JSON.parse(cachedUser);
    }

    try {
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), authConfig.authAPITimeout);

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.error(`Auth API returned ${response.status}: ${response.statusText}`);
        
        // If unauthorized, clear the token
        if (response.status === 401) {
          console.log('Authentication token expired or invalid, logging out...');
          this.logout();
          throw new Error('Authentication token expired or invalid');
        }
        
        throw new Error(`Failed to get user info: ${response.status}`);
      }

      const data = await response.json();

      // Handle new API response format (direct user object)
      if (data.id && data.email) {
        // Convert backend user format to frontend format
        const user: UserInfo = {
          user_id: data.id,
          email: data.email,
          first_name: data.first_name || 'User',
          last_name: data.last_name || '',
          tier: UserTier.TIER_2, // Default to tier 2 for full functionality
          account_id: data.account?.id || null,
          account_slug: data.account?.slug || null,
          workspace_id: data.workspace?.id || null,
          workspace_slug: data.workspace?.slug || null,
          roles: data.roles || ['user']
        };

        // Cache the user data for offline/error scenarios
        try {
          localStorage.setItem('cached_user', JSON.stringify(user));
        } catch {
          // Ignore storage errors
        }

        return user;
      } else {
        throw new Error('Invalid user data format from API');
      }
    } catch (error) {
      // Handle network errors, timeouts, etc.
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          console.error('Auth API request timed out');
          throw new Error('Authentication request timed out');
        } else {
          console.error('Auth API error:', error.message);
          throw error;
        }
      }
      
      throw error;
    }
  }

  // Logout
  public async logout(): Promise<void> {
    try {
      // Call logout endpoint if available
      if (this.token) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
        }).catch(() => {
          // Ignore logout endpoint errors
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearToken();
    }
  }

  // Check if user is authenticated
  public isAuthenticated(): boolean {
    // Always check the current token state (which includes localStorage check)
    return !!this.getToken();
  }

  // Refresh token (if needed)
  public async refreshToken(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.token) {
          this.setToken(data.token);
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Refresh token error:', error);
      return false;
    }
  }

  // Get tier-specific redirect path
  public getTierRedirectPath(user: UserInfo): string {
    switch (user.tier) {
      case UserTier.TIER_0:
        return '/dashboard'; // Individual user dashboard
      case UserTier.TIER_1:
        return '/dashboard'; // Small teams - go to main dashboard
      case UserTier.TIER_2:
        return '/dashboard'; // Enterprise org - go to main dashboard
      default:
        return '/dashboard';
    }
  }

  // Check if user needs tier setup
  public needsTierSetup(user: UserInfo): boolean {
    return !user.tier || user.tier === UserTier.TIER_0;
  }
}

// Export singleton instance
export const authService = AuthService.getInstance(); 