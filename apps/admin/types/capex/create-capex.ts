import { BaseResponse } from "../fetch";


export interface CreateCapexProposalItem {
    name: string;
    description: string;
    justification: string;
    payback_roi?: string;
    proposal_number?: string;
    category: string;
    aop_project_id?: string; // UUID format
    budget_requested: number;
    cost_breakdown?: string;
}



export interface CreateCapexRequest extends CreateCapexProposalItem {
    // Key-value pairs for cost breakdown
    attachments?: File[]; // Optional file attachment
}

export interface CreateCapexResponse extends BaseResponse, CreateCapexProposalItem { }