import { BaseResponse } from '@/src/features/platform/common/types/base';

export interface AutofillCapexRequest {
  files: File[];
  proposal_type: "budgeted" | "unbudgeted";
  aop_id?: string;
  category?: "infrastructure" | "hardware" | "software" | "facility" | "service" | "other";
  priority?: "high" | "medium" | "low";
  field?: string;
  additional_context?: string;
}

export interface CostBreakdown {
  [key: string]: number;
}

export interface AutofillCapexResponse extends BaseResponse {
  proposal_number?: string;
  project_name?: string;
  description?: string;
  justification?: string;
  estimated_cost?: number;
  currency: string;
  timeline?: string;
  vendor?: string;

  confidence_scores: Record<string, number>;

  cost_breakdown?: CostBreakdown;
  payback_roi?: string;
  risks?: string[];

  overall_confidence: number;
  extraction_method: string;
  processing_time_ms?: number;
  status: string;
}

export interface AutofillJobKickoffResponse extends BaseResponse {
  job_id: string;
  status: 'pending' | 'running';
}

export interface AutofillJobStatusResponse extends BaseResponse {
  job_id: string;
  status: 'pending' | 'running' | 'succeeded' | 'failed';
  result?: AutofillCapexResponse;
  error?: string;
  started_at?: string;
  finished_at?: string | null;
}
