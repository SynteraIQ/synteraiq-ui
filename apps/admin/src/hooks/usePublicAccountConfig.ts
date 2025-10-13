/**
 * Public Account Configuration Hook (No Auth Required)
 * 
 * Fetches account branding for login page customization.
 * Works before authentication - perfect for white-labeled login pages.
 */

import { useState, useEffect, useRef } from 'react';

export interface PublicBrandingConfig {
  company_name?: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
  favicon_url?: string;
  background_image_url?: string;
  show_powered_by?: boolean;
}

export interface PublicLoginConfig {
  welcome_message?: string;
  show_standard_login: boolean;
  show_sso_login: boolean;
  sso_provider_name?: string;
  custom_login_url?: string;
}

export interface PublicAccountConfig {
  account_slug: string;
  account_name: string;
  branding: PublicBrandingConfig;
  login: PublicLoginConfig;
}

const DEFAULT_CONFIG: PublicAccountConfig = {
  account_slug: 'default',
  account_name: 'SynteraIQ',
  branding: {
    company_name: 'SynteraIQ',
  },
  login: {
    show_standard_login: true,
    show_sso_login: false,
  },
};

// Cache to avoid redundant API calls
const configCache: Record<string, PublicAccountConfig> = {};

/**
 * Get account slug from environment variable or URL
 * Priority:
 * 1. NEXT_PUBLIC_ACCOUNT_SLUG environment variable (for on-prem deployments)
 * 2. Automatic detection from URL (for multi-tenant SaaS)
 * 3. Default fallback to 'beezops'
 */
function getAccountSlug(): string {
  // 1. Check environment variable first (highest priority)
  if (process.env.NEXT_PUBLIC_ACCOUNT_SLUG) {
    console.log(`[Account Config] Using slug from env: ${process.env.NEXT_PUBLIC_ACCOUNT_SLUG}`);
    return process.env.NEXT_PUBLIC_ACCOUNT_SLUG;
  }
  
  // 2. Auto-detect from URL
  if (typeof window === 'undefined') return 'synteraiq';
  
  const hostname = window.location.hostname;
  
  // Check for subdomain pattern: {slug}.domain.com
  const parts = hostname.split('.');
  if (parts.length >= 3 && parts[0] !== 'www') {
    console.log(`[Account Config] Detected slug from subdomain: ${parts[0]}`);
    return parts[0];
  }
  
  // Check for custom domain: gmr.local, gmr-platform.com
  if (hostname.includes('.local') || hostname.includes('-platform')) {
    const slug = hostname.split('.')[0].replace('-platform', '');
    if (slug !== 'localhost') {
      console.log(`[Account Config] Detected slug from domain: ${slug}`);
      return slug;
    }
  }
  
  // Check for path-based: localhost:3000/{slug}/...
  const path = window.location.pathname;
  const pathParts = path.split('/').filter(Boolean);
  if (pathParts.length > 0 && !['auth', 'api', 'health'].includes(pathParts[0])) {
    console.log(`[Account Config] Detected slug from path: ${pathParts[0]}`);
    return pathParts[0];
  }
  
  // 3. Default fallback
  console.log('[Account Config] Using default slug: synteraiq');
  return 'synteraiq';
}

export function usePublicAccountConfig() {
  const [config, setConfig] = useState<PublicAccountConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasFetched = useRef(false);

  useEffect(() => {
    // Prevent duplicate fetches in React Strict Mode
    if (hasFetched.current) return;
    
    async function fetchConfig() {
      const slug = getAccountSlug();
      
      // Check cache
      if (configCache[slug]) {
        console.log(`[Account Config] Using cached config for ${slug}`);
        setConfig(configCache[slug]);
        setLoading(false);
        hasFetched.current = true;
        return;
      }
      
      console.log(`[Account Config] Fetching config for ${slug}...`);

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/core/account-config/public/accounts/${slug}/config`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) {
          // If account not found, use defaults
          if (response.status === 404) {
            console.warn(`Account ${slug} not found, using defaults`);
            setConfig(DEFAULT_CONFIG);
            setLoading(false);
            return;
          }
          throw new Error(`Failed to fetch config: ${response.statusText}`);
        }

        const data = await response.json();
        
        // Merge with defaults
        const mergedConfig: PublicAccountConfig = {
          ...DEFAULT_CONFIG,
          ...data,
          branding: {
            ...DEFAULT_CONFIG.branding,
            ...data.branding,
          },
          login: {
            ...DEFAULT_CONFIG.login,
            ...data.login,
          },
        };

        // Cache it
        configCache[slug] = mergedConfig;
        setConfig(mergedConfig);
        hasFetched.current = true;
        console.log(`[Account Config] ✓ Config cached for ${slug}`);
      } catch (err) {
        console.error('Error fetching public account config:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        // Fall back to defaults on error
        setConfig(DEFAULT_CONFIG);
        hasFetched.current = true;
      } finally {
        setLoading(false);
      }
    }

    fetchConfig();
  }, []);

  /**
   * Apply primary color to CSS
   */
  useEffect(() => {
    if (config.branding.primary_color && typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--login-primary-color', config.branding.primary_color);
    }
  }, [config.branding.primary_color]);

  /**
   * Apply favicon
   */
  useEffect(() => {
    if (config.branding.favicon_url && typeof document !== 'undefined') {
      const link = document.querySelector("link[rel*='icon']") as HTMLLinkElement || document.createElement('link');
      link.type = 'image/x-icon';
      link.rel = 'shortcut icon';
      link.href = config.branding.favicon_url;
      if (!document.querySelector("link[rel*='icon']")) {
        document.getElementsByTagName('head')[0].appendChild(link);
      }
    }
  }, [config.branding.favicon_url]);

  return {
    config,
    loading,
    error,
    // Helper properties for easy access
    companyName: config.branding.company_name || config.account_name,
    logoUrl: config.branding.logo_url,
    primaryColor: config.branding.primary_color,
    secondaryColor: config.branding.secondary_color,
    welcomeMessage: config.login.welcome_message,
    showStandardLogin: config.login.show_standard_login,
    showSSOLogin: config.login.show_sso_login,
    ssoProviderName: config.login.sso_provider_name || 'Microsoft',
    backgroundImageUrl: config.branding.background_image_url,
  };
}

/**
 * Clear the config cache (useful after account updates)
 */
export function clearPublicConfigCache(slug?: string) {
  if (slug) {
    delete configCache[slug];
  } else {
    Object.keys(configCache).forEach(key => delete configCache[key]);
  }
}

