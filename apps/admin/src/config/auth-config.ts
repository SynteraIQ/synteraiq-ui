/**
 * Authentication Configuration
 * 
 * Controls auth behavior and API integration
 */

export const authConfig = {
  /**
   * Enable/disable auth API calls
   * Set to false to run in offline/demo mode with default user
   */
  enableAuthAPI: process.env.NEXT_PUBLIC_ENABLE_AUTH_API !== 'false',
  
  /**
   * Auth API timeout in milliseconds
   */
  authAPITimeout: 3000,
  
  /**
   * Whether to cache user data for offline use
   */
  enableUserCache: true,
  
  /**
   * Default user role when auth is disabled or fails
   */
  defaultRole: 'viewer',
  
  /**
   * Whether to show auth errors to users
   */
  showAuthErrors: false,
  
  /**
   * Fallback mode behavior
   * 'guest' - Use guest user with limited permissions
   * 'cached' - Use last known user from cache
   * 'demo' - Use demo user with full permissions
   */
  fallbackMode: 'guest' as 'guest' | 'cached' | 'demo'
};

// Helper to check if we should make auth API calls
export const shouldUseAuthAPI = () => {
  return authConfig.enableAuthAPI && typeof window !== 'undefined';
};