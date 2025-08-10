import { useMemo } from 'react';
import { Approval } from '../types';

export interface ApprovalActivity {
  id: string;
  type: 'approved' | 'pending_approval' | 'rejected';
  title: string;
  description: string;
  timestamp: string;
}

export interface ApprovalStats {
  pending: number;
  thisWeek: number;
  overdue: number;
  totalValue: number;
  recentActivity: ApprovalActivity[];
}

export const useApprovalStats = (approvals: Approval[]): ApprovalStats => {
  return useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const pending = approvals.filter(a => a.status === 'pending_approval').length;

    const thisWeek = approvals.filter((a: Approval) => {
      if (!a.request_date) return false;
      const createdDate = new Date(a.request_date);
      return createdDate >= weekAgo;
    }).length;

    const overdue = approvals.filter((a: Approval) => {
      if (a.status !== 'pending_approval' || !a.request_date) return false;
      const createdDate = new Date(a.request_date);
      const daysDiff = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff > 3; // Consider overdue if pending for more than 3 days
    }).length;
    
    const totalValue = approvals.reduce((sum, a) => sum + (a.amount || 0), 0);

    // Get recent activity - sort by request_date and take top 5
    const recentActivity: ApprovalActivity[] = approvals
      .filter(a => a.request_date)
      .sort((a, b) => {
        const dateA = new Date(a.request_date!).getTime();
        const dateB = new Date(b.request_date!).getTime();
        return dateB - dateA; // Sort descending (most recent first)
      })
      .slice(0, 5)
      .map(approval => ({
        id: approval.id,
        type: approval.status as 'approved' | 'pending_approval' | 'rejected',
        title: `${approval.project_name} ${approval.status}`,
        description: approval.description || `${approval.department} - ${approval.requester_name || 'Unknown'}`,
        timestamp: approval.request_date!
      }));

    return {
      pending,
      thisWeek,
      overdue,
      totalValue,
      recentActivity
    };
  }, [approvals]);
};