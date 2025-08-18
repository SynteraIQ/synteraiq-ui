/**
 * Type definitions for IO/WBS IQ module
 */

export interface IOWBSItem {
  id: string;
  type: 'IO' | 'WBS';
  title: string;
  department: string;
  costCenter: string;
  amount: string;
  status: 'active' | 'pending_approval' | 'rejected' | 'expired';
  createdBy: string;
  createdDate: string;
  approvedBy?: string;
  validity?: string;
  pendingWith?: string;
  daysWaiting?: number;
}

export interface IOWBSStatistics {
  totalActive: number;
  pendingApproval: number;
  approvedThisMonth: number;
  totalValue: string;
  avgApprovalTime: string;
}

export interface IOWBSData {
  active: IOWBSItem[];
  pending: IOWBSItem[];
  statistics: IOWBSStatistics;
}

export interface IOWBSConversationState {
  message?: string;
  action?: IOWBSAction;
  item?: IOWBSItem;
}

export type IOWBSAction = 
  | 'create_io'
  | 'create_wbs'
  | 'view_details'
  | 'modify'
  | 'check_status'
  | 'follow_up'
  | 'submit_draft';

export interface IOWBSFormData {
  type?: 'IO' | 'WBS';
  title?: string;
  department?: string;
  costCenter?: string;
  description?: string;
  justification?: string;
  amount?: string;
  deliverables?: string;
  action?: string;
}

export interface IOWBSInsight {
  type: 'info' | 'warning' | 'success' | 'error';
  title: string;
  description: string;
  action?: string;
  actionLabel?: string;
}