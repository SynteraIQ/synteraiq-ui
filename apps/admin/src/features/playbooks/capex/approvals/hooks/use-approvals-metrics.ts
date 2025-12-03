import { useMemo } from 'react';
import { Approval } from '../model/types';

export interface ApprovalMetrics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  onHold: number;
  averageAmount: number;
  totalAmount: number;
  highPriorityCount: number;
  overdueCount: number;
  averageDaysPending: number;
  byDepartment: Record<string, number>;
  byPriority: Record<string, number>;
  completionRate: number;
  approvalRate: number;
  rejectionRate: number;
}

export function useApprovalsMetrics(approvals: Approval[]): ApprovalMetrics {
  return useMemo(() => {
    if (!approvals || approvals.length === 0) {
      return {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        onHold: 0,
        averageAmount: 0,
        totalAmount: 0,
        highPriorityCount: 0,
        overdueCount: 0,
        averageDaysPending: 0,
        byDepartment: {},
        byPriority: {},
        completionRate: 0,
        approvalRate: 0,
        rejectionRate: 0,
      };
    }

    // Calculate status counts
    const statusCounts = approvals.reduce((acc, approval) => {
      const status = approval.status?.toLowerCase() || 'unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const total = approvals.length;
    const pending = statusCounts['pending_approval'] || 0;
    const approved = statusCounts['approved'] || 0;
    const rejected = statusCounts['rejected'] || 0;
    const onHold = statusCounts['hold'] || statusCounts['on_hold'] || statusCounts['on-hold'] || 0;

    // Calculate amounts - handle null values properly
    const amounts = approvals
      .map(a => {
        // Handle various amount field types safely
        const amt = a.proposal_details?.budget_requested;
        if (amt === null || amt === undefined) return 0;
        if (typeof amt === 'number') return amt;
        if (typeof amt === 'string') {
          const parsed = parseFloat(amt);
          return isNaN(parsed) ? 0 : parsed;
        }
        return 0;
      })
      .filter(amount => amount > 0);

    const totalAmount = amounts.reduce((sum, amount) => sum + amount, 0);
    const averageAmount = amounts.length > 0 ? totalAmount / amounts.length : 0;

    // Calculate priority metrics
    const highPriorityCount = approvals.filter(
      a => a.priority?.toLowerCase() === 'high'
    ).length;

    // Calculate overdue count (using is_overdue field)
    const overdueCount = approvals.filter(a => a.is_overdue).length;

    // Calculate average days pending (not available in simplified Approval interface)
    const averageDaysPending = 0;

    // Group by department
    const byDepartment = approvals.reduce((acc, approval) => {
      const dept = approval.proposal_details?.department_name || 'Unknown';
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Group by priority
    const byPriority = approvals.reduce((acc, approval) => {
      const priority = approval.priority || 'normal';
      acc[priority] = (acc[priority] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calculate rates
    const completedCount = approved + rejected;
    const completionRate = total > 0 ? (completedCount / total) * 100 : 0;
    const approvalRate = completedCount > 0 ? (approved / completedCount) * 100 : 0;
    const rejectionRate = completedCount > 0 ? (rejected / completedCount) * 100 : 0;

    return {
      total,
      pending,
      approved,
      rejected,
      onHold,
      averageAmount,
      totalAmount,
      highPriorityCount,
      overdueCount,
      averageDaysPending,
      byDepartment,
      byPriority,
      completionRate,
      approvalRate,
      rejectionRate,
    };
  }, [approvals]);
}