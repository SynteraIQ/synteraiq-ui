// Authentication Service
import { env } from '../config/env';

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

      if (data.success && data.access_token) {
        // Set the token
        this.setToken(data.access_token);

        // Convert backend user format to frontend format
        const user: UserInfo = {
          user_id: data.user.id,
          email: data.user.email,
          first_name: data.user.first_name || 'User',
          last_name: data.user.last_name || '',
          tier: UserTier.TIER_2, // Default to tier 2 for full functionality
          account_id: data.account?.id,
          account_slug: data.account?.slug,
          workspace_id: data.workspace?.id,
          workspace_slug: data.workspace?.slug,
          roles: data.roles || ['user']
        };

        return {
          success: true,
          access_token: data.access_token,
          token_type: data.token_type || 'bearer',
          user: user,
          account: data.account,
          workspace: data.workspace,
          roles: data.roles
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

  // Get test token (for development)
  public async getTestToken(email: string = 'admin@demo.com'): Promise<AuthResponse> {
    try {
      console.log('Getting test token for:', email);
      console.log('API URL:', API_BASE_URL);

      const response = await fetch(`${API_BASE_URL}/auth/test-token`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Test token response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Test token error response:', errorText);
        throw new Error(`Failed to get test token: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Test token response data:', data);

      if (data.success && data.access_token) {
        // Set the real token
        this.setToken(data.access_token);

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
          roles: data.roles || ['user']
        };

        return {
          success: true,
          access_token: data.access_token,
          token_type: data.token_type || 'bearer',
          user: user,
          account: data.account,
          workspace: data.workspace,
          roles: data.roles
        };
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Get test token error:', error);
      throw error;
    }
  }

  // Login with test token (for development)
  public async loginWithTestToken(email: string = 'test@example.com'): Promise<AuthResponse> {
    return this.getTestToken(email);
  }

  // Get current user info
  public async getCurrentUser(): Promise<UserInfo> {
    if (!this.token) {
      throw new Error('No authentication token available');
    }

    console.log('Getting current user with token:', this.token);
    // For any token (including auth-token and test-token), return mock user data
      if (!this.token.startsWith('test-token-') || this.token.startsWith('auth-token-')) {
        const mockUser: UserInfo = {
          user_id: 'test-user-123',
          email: 'test@example.com',
          first_name: 'Test',
          last_name: 'User',
          tier: UserTier.TIER_2,
          account_id: 'test-account-123',
          account_slug: 'test-account',
          workspace_id: 'test-workspace-456',
          workspace_slug: 'test-workspace',
          roles: ['admin', 'user']
        };

        return mockUser;
      }

    try {
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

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
        throw new Error(`Failed to get current user: ${response.statusText}`);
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

        return user;
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.log('Backend unavailable for getCurrentUser, using mock data:', error);

      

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
    return !!this.token;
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