/**
 * Mock data for Proposals feature
 * Centralized mock data for CapEx metrics, proposals, and related data
 */

import { FetchCapexProposalsResponse } from "../api/useFetchCapexProposals";
import { Proposal } from "./types";

export type CapexMetrics = {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  onHold: number;
  approvalRate: number;
  avgApprovalTime: number; // in days
  monthlyChange: {
    total: number; // percentage
    pending: number; // absolute count
    approved: number; // percentage
    rejected: number; // percentage
  };
};

export const mockCapexMetrics: CapexMetrics = {
  total: 156,
  pending: 23,
  approved: 98,
  rejected: 18,
  onHold: 17,
  approvalRate: 63,
  avgApprovalTime: 12,
  monthlyChange: {
    total: 12, // +12%
    pending: 5, // +5 new
    approved: 63, // approval rate
    rejected: -8, // -8%
  }
};

export const mockProposal = (index: number = 1): Proposal => {
    return {
        id: `${index}`,
        proposal_no: `${index}12345`,
        name: 'Test Proposal',
        category: 'budgeted',
        status: 'approved',
        priority: 'high',
        department_name: 'IT',
        aop_project_id: '1',
        aop_project_name: 'Test Project',
        is_budgeted: true,
        budget_base: '10000',
        base_currency: 'INR',
        original_currency: 'INR',
        total_capex: '10000',
        total_opex: '5000',
        total_cost: '15000',
        submitted_by: '1',
        submitter_name: 'John Doe',
        submitted_at: '2022-01-01T00:00:00.000Z',
        is_approved: true,
        approved_at: '2022-01-01T00:00:00.000Z',
        attachment_count: 2,
        has_sow: true,
        has_estimate: true,
        created_at: '2022-01-01T00:00:00.000Z',
        updated_at: '2022-01-01T00:00:00.000Z',
        workflow_template_id: '1',
        workflow_definition_id: '1',
        workflow_run_id: '1',
        justification: 'Test justification',
        payback_roi: '10% per year',
    }
}

export const mockFetchManyProposals: FetchCapexProposalsResponse = {
    items: Array.from({ length: 10 }).map((_, index) => mockProposal(index + 1)),
    total: 10,
    page: 1,
    page_size: 10,
    total_pages: 1,
    has_next: false,
    has_prev: false,
};
