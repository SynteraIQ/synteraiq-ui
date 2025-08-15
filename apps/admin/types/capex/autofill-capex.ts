import { BaseResponse } from "../fetch";

export interface AutofillCapexRequest {
  files: File[];
  proposal_type: "budgeted" | "unbudgeted";
  aop_id?: string;
  category?: "infrastructure" | "hardware" | "software" | "facility" | "service" | "other";
  priority?: "high" | "medium" | "low";
  additional_context?: string;
}

export interface CostBreakdown {
  [key: string]: number;
}

export interface ROIAnalysis {
  percentage?: number;
  payback_months?: number;
  npv?: number;
  irr?: number;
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
  roi_analysis?: ROIAnalysis;
  risks?: string[];
  
  overall_confidence: number;
  extraction_method: string;
  processing_time_ms?: number;
  status: string;
}