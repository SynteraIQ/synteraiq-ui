/**
 * CrossUtilStatusBadge Component
 * 
 * Displays colored status badge for cross-utilization requests
 */

import { Badge } from '@synteraiq/design-system';
import type { CrossUtilizationStatus } from '../../model/types';

interface CrossUtilStatusBadgeProps {
  status: CrossUtilizationStatus;
}

const statusConfig: Record<
  CrossUtilizationStatus,
  { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
> = {
  draft: { label: 'Draft', variant: 'secondary' },
  submitted: { label: 'Submitted', variant: 'default' },
  allocated: { label: 'Allocated', variant: 'default' },
  approved: { label: 'Approved', variant: 'default' },
  transferred: { label: 'Transferred', variant: 'default' },
  rejected: { label: 'Rejected', variant: 'destructive' },
  cancelled: { label: 'Cancelled', variant: 'outline' },
};

const statusColors: Record<CrossUtilizationStatus, string> = {
  draft: 'bg-gray-100 text-gray-700 border-gray-200',
  submitted: 'bg-blue-100 text-blue-700 border-blue-200',
  allocated: 'bg-purple-100 text-purple-700 border-purple-200',
  approved: 'bg-green-100 text-green-700 border-green-200',
  transferred: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-100 text-red-700 border-red-200',
  cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
};

export const CrossUtilStatusBadge = ({ status }: CrossUtilStatusBadgeProps) => {
  const config = statusConfig[status];
  const colorClass = statusColors[status];

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${colorClass}`}
    >
      {config.label}
    </span>
  );
};

