/**
 * Account Branding Hook (Phase 1 White-Labeling)
 * 
 * Fetches and caches account branding configuration including:
 * - Visual branding (logo, colors, company name)
 * - UI terminology overrides
 * - SSO configuration
 */

import { useState, useEffect } from 'react';
import { AccountBranding, BrandingConfig, UILabelsConfig } from '../../types/account';
import { useAuth } from '@/src/providers/AuthContext';
import { authStorage } from '@/src/features/auth/utils/auth-storage';

const DEFAULT_BRANDING: AccountBranding = {
  branding: {
    company_name: 'SynteraIQ',
    show_powered_by: true,
  },
  ui_labels: {
    workspace: 'Business Unit',
    workspaces: 'Business Units',
    workspace_lowercase: 'business unit',
    workspaces_lowercase: 'business units',
    department: 'Department',
    departments: 'Departments',
    project: 'Project',
    projects: 'Projects',
  },
};

// Cache branding per account to avoid redundant API calls
const brandingCache: Record<string, AccountBranding> = {};

export function useAccountBranding() {
  const { user } = useAuth();
  const [branding, setBranding] = useState<AccountBranding>(DEFAULT_BRANDING);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBranding() {
      if (!user?.account_id) {
        setBranding(DEFAULT_BRANDING);
        setLoading(false);
        return;
      }

      // Check cache first
      if (brandingCache[user.account_id]) {
        setBranding(brandingCache[user.account_id]);
        setLoading(false);
        return;
      }

      try {
        // Get access token
        const accessToken = authStorage.getAccessToken();
        
        if (!accessToken) {
          console.warn('No access token available for branding fetch');
          setBranding(DEFAULT_BRANDING);
          setLoading(false);
          return;
        }
        
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/core/accounts/${user.account_id}/branding`,
          {
            credentials: 'include',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch branding');
        }

        const data = await response.json();
        
        // Merge with defaults to ensure all fields are present
        const mergedBranding: AccountBranding = {
          branding: {
            ...DEFAULT_BRANDING.branding,
            ...data.branding,
          },
          ui_labels: {
            ...DEFAULT_BRANDING.ui_labels,
            ...data.ui_labels,
          },
          sso: data.sso,
        };

        // Cache for future use
        brandingCache[user.account_id] = mergedBranding;
        setBranding(mergedBranding);
      } catch (err) {
        console.error('Error fetching account branding:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setBranding(DEFAULT_BRANDING);
      } finally {
        setLoading(false);
      }
    }

    fetchBranding();
  }, [user?.account_id]);

  /**
   * Get a UI label with fallback to default
   */
  const getLabel = (key: keyof UILabelsConfig, fallback: string): string => {
    const value = branding.ui_labels[key];
    // Handle custom_labels which is an object, not a string
    if (key === 'custom_labels' || typeof value !== 'string') {
      return fallback;
    }
    return value || fallback;
  };

  /**
   * Apply primary color to element styles
   */
  const applyPrimaryColor = (): React.CSSProperties => {
    if (branding.branding.primary_color) {
      return { color: branding.branding.primary_color };
    }
    return {};
  };

  /**
   * Apply secondary color to element styles
   */
  const applySecondaryColor = (): React.CSSProperties => {
    if (branding.branding.secondary_color) {
      return { color: branding.branding.secondary_color };
    }
    return {};
  };

  return {
    branding,
    loading,
    error,
    getLabel,
    applyPrimaryColor,
    applySecondaryColor,
  };
}

/**
 * Invalidate the branding cache (useful after updates)
 */
export function invalidateBrandingCache(accountId?: string) {
  if (accountId) {
    delete brandingCache[accountId];
  } else {
    Object.keys(brandingCache).forEach(key => delete brandingCache[key]);
  }
}

