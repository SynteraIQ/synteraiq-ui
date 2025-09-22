/**
 * Types for IQ Module management
 */

export interface IQModule {
  id: string;
  name: string;
  description: string;
  category: string;
  is_foundation: boolean;
  dependencies: string[];
  features: string[];
  pricing_tier: 'standard' | 'professional' | 'enterprise';
  monthly_price: number;
  status: 'available' | 'coming_soon' | 'beta';
  icon: string;
  color: string;
}

export interface IQModulesResponse {
  success: boolean;
  message: string;
  data: {
    available_modules: IQModule[];
    enabled_modules: string[];
    total_available: number;
  };
}