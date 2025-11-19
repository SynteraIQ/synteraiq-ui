/**
 * AOP Projects Types
 * 
 * These types should match the backend API responses.
 * Once OpenAPI generation is working, these will be auto-generated.
 */

import type { AopProject } from '@/types/aop';

// Common option type used across metadata
interface MetadataOption {
  value: string;
  label: string;
  count: number;
}

// AOP Projects metadata response
export interface AOPProjectMetadata {
  departments: Array<string | { code: string; name: string; value?: string; count?: number }>;
  statuses: MetadataOption[];
  types: MetadataOption[];
  natures: MetadataOption[];
  priorities: MetadataOption[];
  budget_range: {
    min: number;
    max: number;
  };
  fiscal_years: number[];
  time_ranges: {
    value: string;
    label: string;
  }[];
  summary: {
    total_projects: number;
    total_planned: number;
    total_actuals: number;
    total_balance: number;
    avg_completion_rate: number;
    projects_by_status: {
      addition: number;
      work_in_progress: number;
      provisional: number;
      delayed: number;
      project_for_fy26: number;
    };
  };
}

// Export AopProject type for convenience
export type { AopProject };