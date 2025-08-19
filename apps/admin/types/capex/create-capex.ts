import { BaseResponse } from "../fetch";


export interface CreateCapexProposalItem {
    name: string;
    description: string;
    justification: string;
    payback_roi?: string;
    proposal_no?: string;  // Changed from proposal_number to match backend
    category: string;
    aop_project_id?: string; // UUID format
    budget_requested: number;
    cost_breakdown?: string;  // Will be parsed as JSON if needed
}



export interface CreateCapexRequest extends CreateCapexProposalItem {
    // Note: Attachments are handled separately in MVP, not sent in the create request
}

export interface CreateCapexResponse extends BaseResponse, CreateCapexProposalItem { }