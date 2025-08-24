import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils";

const statusBadgeVariants = cva(
  "rounded-full font-medium border",
  {
    variants: {
      status: {
        draft: "bg-gray-100 text-gray-800 border-gray-200",
        submitted: "bg-blue-100 text-blue-800 border-blue-200",
        pending: "bg-blue-100 text-blue-800 border-blue-200",
        pending_approval: "bg-blue-100 text-blue-800 border-blue-200",
        approved: "bg-green-100 text-green-800 border-green-200",
        rejected: "bg-red-100 text-red-800 border-red-200",
        on_hold: "bg-yellow-100 text-yellow-800 border-yellow-200",
        cancelled: "bg-gray-100 text-gray-800 border-gray-200",
        in_progress: "bg-indigo-100 text-indigo-800 border-indigo-200",
        in_review: "bg-purple-100 text-purple-800 border-purple-200",
        completed: "bg-green-100 text-green-800 border-green-200",
        failed: "bg-red-100 text-red-800 border-red-200",
        expired: "bg-orange-100 text-orange-800 border-orange-200",
        addition: "bg-teal-100 text-teal-800 border-teal-200",
        work_in_progress: "bg-amber-100 text-amber-800 border-amber-200",
        provisional: "bg-sky-100 text-sky-800 border-sky-200",
        project_for_fy26: "bg-violet-100 text-violet-800 border-violet-200",
        delayed: "bg-rose-100 text-rose-800 border-rose-200",
        default: "bg-gray-100 text-gray-800 border-gray-200",
      },
      compact: {
        true: "px-2 py-0.5 text-xs",
        false: "px-3 py-1 text-xs",
      },
    },
    defaultVariants: {
      status: "default",
      compact: false,
    },
  }
);

export const STATUS = {
  draft: "draft",
  submitted: "submitted",
  pending: "pending",
  pending_approval: "pending_approval",
  approved: "approved",
  rejected: "rejected",
  on_hold: "on_hold",
  cancelled: "cancelled",
  in_progress: "in_progress",
  in_review: "in_review",
  completed: "completed",
  failed: "failed",
  expired: "expired",
  addition: "addition",
  work_in_progress: "work_in_progress",
  provisional: "provisional",
  project_for_fy26: "project_for_fy26",
  delayed: "delayed",
} as const;

export type Status = typeof STATUS[keyof typeof STATUS];

export interface StatusBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof statusBadgeVariants> {
  /**
   * The status value to display
   */
  status: Status;
  /**
   * Custom text to display instead of formatted status
   */
  text?: string;
  /**
   * Whether to use a compact size variant
   */
  compact?: boolean;
}

const getStatusText = (status: Status | string) => {
  if (!status) return "";
  const statusText = (status in STATUS ? STATUS[status as keyof typeof STATUS] : status);
  // Replace underscores with non-breaking spaces to keep words together
  return statusText.replace(/_/g, '\u00A0').toUpperCase();
};

/**
 * StatusBadge component for displaying status indicators with consistent styling.
 * 
 * @example
 * ```tsx
 * <StatusBadge status="pending_approval" />
 * <StatusBadge status="approved" text="Custom Text" />
 * <StatusBadge status="in_progress" compact />
 * ```
 */
const StatusBadge = React.forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ className, status, text, compact, ...props }, ref) => {
    if (!status) {
      return <span className={cn("text-gray-500", className)} {...props}>Unknown</span>;
    }
    
    // Convert status to lowercase and replace spaces with underscores for matching
    status = String(status).toLowerCase().replace(/\s+/g, '_') as Status;
    
    // Map unknown statuses to a known variant for styling
    const statusVariant = status in STATUS ? status : "default";
    
    return (
      <span
        ref={ref}
        className={cn(statusBadgeVariants({ status: statusVariant, compact }), className)}
        {...props}
      >
        {text || getStatusText(status)}
      </span>
    );
  }
);

StatusBadge.displayName = "StatusBadge";

export { StatusBadge, statusBadgeVariants };