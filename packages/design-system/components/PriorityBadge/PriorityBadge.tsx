import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@synteraiq/utils";

const priorityBadgeVariants = cva(
  "px-3 py-1 rounded-full text-xs font-medium border",
  {
    variants: {
      priority: {
        low: "bg-green-100 text-green-800 border-green-200",
        medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
        high: "bg-red-100 text-red-800 border-red-200",
        default: "bg-gray-100 text-gray-800 border-gray-200",
      },
    },
    defaultVariants: {
      priority: "default",
    },
  }
);

export const PRIORITY = {
  low: "low",
  medium: "medium",
  high: "high",
} as const;

export type Priority = typeof PRIORITY[keyof typeof PRIORITY];

export interface PriorityBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof priorityBadgeVariants> {
  /**
   * The priority value to display
   */
  priority: Priority;
  /**
   * Custom text to display instead of formatted priority
   */
  text?: string;
}

const getPriorityText = (priority: Priority | string) => {
  const priorityText = (priority in PRIORITY ? PRIORITY[priority as keyof typeof PRIORITY] : priority);
  return priorityText.toUpperCase();
};

/**
 * PriorityBadge component for displaying priority indicators with consistent styling.
 * 
 * @example
 * ```tsx
 * <PriorityBadge priority="low" />
 * <PriorityBadge priority="high" text="Critical" />
 * ```
 */
const PriorityBadge = React.forwardRef<HTMLSpanElement, PriorityBadgeProps>(
  ({ className, priority, text, ...props }, ref) => {
    // Map unknown priorities to a known variant for styling
    const priorityVariant = priority in PRIORITY ? priority : "default";

    return (
      <span
        ref={ref}
        className={cn(priorityBadgeVariants({ priority: priorityVariant }), className)}
        {...props}
      >
        {text || getPriorityText(priority)}
      </span>
    );
  }
);

PriorityBadge.displayName = "PriorityBadge";

export { PriorityBadge, priorityBadgeVariants };