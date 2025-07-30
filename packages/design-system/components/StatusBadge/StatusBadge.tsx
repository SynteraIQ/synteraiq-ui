import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

const statusBadgeVariants = cva(
  "px-3 py-1 rounded-full text-xs font-medium border",
  {
    variants: {
      status: {
        draft: "bg-gray-100 text-gray-800 border-gray-200",
        pending: "bg-blue-100 text-blue-800 border-blue-200",
        approved: "bg-green-100 text-green-800 border-green-200",
        rejected: "bg-red-100 text-red-800 border-red-200",
        on_hold: "bg-yellow-100 text-yellow-800 border-yellow-200",
        in_progress: "bg-indigo-100 text-indigo-800 border-indigo-200",
        completed: "bg-green-100 text-green-800 border-green-200",
        failed: "bg-red-100 text-red-800 border-red-200",
        default: "bg-gray-100 text-gray-800 border-gray-200",
      },
    },
    defaultVariants: {
      status: "default",
    },
  }
);

export interface StatusBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof statusBadgeVariants> {
  /**
   * The status value to display
   */
  status: string;
  /**
   * Custom text to display instead of formatted status
   */
  text?: string;
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'draft': return 'DRAFT';
    case 'pending': return 'PENDING';
    case 'approved': return 'APPROVED';
    case 'rejected': return 'REJECTED';
    case 'on_hold': return 'ON HOLD';
    case 'in_progress': return 'IN PROGRESS';
    case 'completed': return 'COMPLETED';
    case 'failed': return 'FAILED';
    default: return status.toUpperCase();
  }
};

/**
 * StatusBadge component for displaying status indicators with consistent styling.
 * 
 * @example
 * ```tsx
 * <StatusBadge status="pending" />
 * <StatusBadge status="approved" text="Custom Text" />
 * ```
 */
const StatusBadge = React.forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ className, status, text, ...props }, ref) => {
    // Map unknown statuses to a known variant for styling
    const statusVariant = ['draft', 'pending', 'approved', 'rejected', 'on_hold', 'in_progress', 'completed', 'failed'].includes(status) 
      ? status as any 
      : 'default';

    return (
      <span
        ref={ref}
        className={cn(statusBadgeVariants({ status: statusVariant }), className)}
        {...props}
      >
        {text || getStatusText(status)}
      </span>
    );
  }
);

StatusBadge.displayName = "StatusBadge";

export { StatusBadge, statusBadgeVariants };