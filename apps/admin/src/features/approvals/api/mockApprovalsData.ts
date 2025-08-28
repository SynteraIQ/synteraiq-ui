/**
 * Mock data for approvals
 * Use this when backend is not available
 */

import type { ApprovalsMetadata, Approval, ApprovalsListResponse } from '@/src/types/api/approvals';
import { ProposalStatus } from '../../proposals/model/types';

export const mockApprovalsMetadata: ApprovalsMetadata = {
  departments: ['IT', 'Marketing', 'HR', 'Operations', 'Finance'],
  statuses: [
    { value: 'all', label: 'All Status', count: 15 },
    { value: 'draft', label: 'Draft', count: 2 },
    { value: 'pending', label: 'Pending', count: 5 },
    { value: 'submitted', label: 'Submitted', count: 3 },
    { value: 'approved', label: 'Approved', count: 4 },
    { value: 'rejected', label: 'Rejected', count: 1 },
  ],
  stages: [
    'Manager Review',
    'Finance Review',
    'Director Approval',
    'CEO Approval',
    'Completed'
  ],
  time_ranges: [
    { value: 'last7', label: 'Last 7 days' },
    { value: 'last30', label: 'Last 30 days' },
    { value: 'last90', label: 'Last 90 days' },
    { value: 'quarter', label: 'This Quarter' },
    { value: 'year', label: 'This Year' },
    { value: 'all', label: 'All Time' },
  ],
  summary: {
    total_approvals: 15,
    total_requested: 2500000,
    total_available: 3500000,
    avg_days_pending: 3.5,
  }
};

export const mockApprovals: Approval[] = [
  {
    id: '1',
    proposal_id: 'PR-2024-001',
    project_name: 'Cloud Infrastructure Upgrade',
    department: 'IT',
    amount: 500000,
    budget_available: 750000,
    status: ProposalStatus.PENDING_APPROVAL,
    current_stage: 'Manager Review',
    days_pending: 3,
    created_at: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    proposal_id: 'PR-2024-002',
    project_name: 'Marketing Campaign Q1',
    department: 'Marketing',
    amount: 150000,
    budget_available: 200000,
    status: ProposalStatus.APPROVED,
    current_stage: 'Completed',
    days_pending: 0,
    created_at: '2024-01-10T10:00:00Z',
    approved_by: 'john.doe@company.com',
  },
  {
    id: '3',
    proposal_id: 'PR-2024-003',
    project_name: 'Employee Training Program',
    department: 'HR',
    amount: 75000,
    budget_available: 100000,
    status: ProposalStatus.SUBMITTED,
    current_stage: 'Finance Review',
    days_pending: 5,
    created_at: '2024-01-12T10:00:00Z',
  },
];

export const getMockApprovalsResponse = (
  page: number = 1,
  pageSize: number = 20
): ApprovalsListResponse => {
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const items = mockApprovals.slice(start, end);
  
  return {
    items,
    total: mockApprovals.length,
    page,
    page_size: pageSize,
    total_pages: Math.ceil(mockApprovals.length / pageSize),
  };
};