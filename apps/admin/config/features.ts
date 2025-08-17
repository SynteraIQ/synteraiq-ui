/**
 * Feature flags configuration
 * Toggle features on/off without deploying new code
 */

export const FEATURE_FLAGS = {
  // Use new finance/capex structure instead of chat/finance
  USE_NEW_CAPEX_STRUCTURE: process.env.NEXT_PUBLIC_USE_NEW_CAPEX_STRUCTURE === 'true' || true, // Default to true for MVP
  
  // Enable AI insights panel
  ENABLE_AI_INSIGHTS: process.env.NEXT_PUBLIC_ENABLE_AI_INSIGHTS === 'true' || true,
  
  // Enable file upload in CapEx
  ENABLE_CAPEX_UPLOAD: process.env.NEXT_PUBLIC_ENABLE_CAPEX_UPLOAD === 'true' || true,
  
  // Use mock data for development
  USE_MOCK_DATA: process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true' || false,
} as const;

// Helper to check if a feature is enabled
export function isFeatureEnabled(feature: keyof typeof FEATURE_FLAGS): boolean {
  return FEATURE_FLAGS[feature] ?? false;
}