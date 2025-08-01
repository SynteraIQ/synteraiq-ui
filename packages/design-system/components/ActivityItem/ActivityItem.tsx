import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@synteraiq/utils";

const activityItemVariants = cva(
  [
    "flex items-center space-x-3 p-3 rounded-lg transition-colors",
    "hover:bg-opacity-70"
  ],
  {
    variants: {
      status: {
        success: "bg-green-50 hover:bg-green-100",
        warning: "bg-orange-50 hover:bg-orange-100", 
        error: "bg-red-50 hover:bg-red-100",
        info: "bg-blue-50 hover:bg-blue-100",
        neutral: "bg-gray-50 hover:bg-gray-100"
      }
    },
    defaultVariants: {
      status: "neutral"
    }
  }
);

const statusIndicatorVariants = cva(
  [
    "w-3 h-3 rounded-full flex-shrink-0"
  ],
  {
    variants: {
      status: {
        success: "bg-green-500",
        warning: "bg-orange-500",
        error: "bg-red-500", 
        info: "bg-blue-500",
        neutral: "bg-gray-400"
      }
    },
    defaultVariants: {
      status: "neutral"
    }
  }
);

const statusIconVariants = cva(
  [
    "w-5 h-5 flex-shrink-0"
  ],
  {
    variants: {
      status: {
        success: "text-green-500",
        warning: "text-orange-500",
        error: "text-red-500",
        info: "text-blue-500", 
        neutral: "text-gray-400"
      }
    },
    defaultVariants: {
      status: "neutral"
    }
  }
);

export interface ActivityItemProps extends VariantProps<typeof activityItemVariants> {
  /**
   * Main activity title/message
   */
  title: string;
  /**
   * Timestamp of the activity
   */
  timestamp: string;
  /**
   * Optional status icon to display instead of dot
   */
  statusIcon?: React.ReactNode;
  /**
   * Optional additional details
   */
  details?: string;
  /**
   * Click handler for the activity item
   */
  onClick?: () => void;
  /**
   * Additional className
   */
  className?: string;
}

/**
 * ActivityItem component for displaying recent activities with clear status indicators.
 * 
 * @example
 * ```tsx
 * <ActivityItem
 *   status="success"
 *   title="AOP file uploaded successfully"
 *   timestamp="2 hours ago"
 *   statusIcon={<CheckCircleIcon />}
 *   onClick={() => console.log('Activity clicked')}
 * />
 * ```
 */
const ActivityItem = React.forwardRef<HTMLDivElement, ActivityItemProps>(
  ({ 
    status = "neutral",
    title,
    timestamp,
    statusIcon,
    details,
    onClick,
    className,
    ...props 
  }, ref) => {
    const isClickable = !!onClick;

    return (
      <div
        ref={ref}
        className={cn(
          activityItemVariants({ status }),
          {
            "cursor-pointer": isClickable,
            "hover:shadow-sm": isClickable
          },
          className
        )}
        onClick={onClick}
        role={isClickable ? "button" : undefined}
        tabIndex={isClickable ? 0 : undefined}
        onKeyDown={isClickable ? (e) => {
          if ((e.key === 'Enter' || e.key === ' ') && onClick) {
            e.preventDefault();
            onClick();
          }
        } : undefined}
        {...props}
      >
        {/* Status Indicator */}
        <div className={cn(statusIndicatorVariants({ status }))} />
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">
            {title}
          </p>
          {details && (
            <p className="text-xs text-gray-600 mt-0.5">
              {details}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            {timestamp}
          </p>
        </div>

        {/* Status Icon */}
        {statusIcon && (
          <div className={cn(statusIconVariants({ status }))}>
            {statusIcon}
          </div>
        )}
      </div>
    );
  }
);

ActivityItem.displayName = "ActivityItem";

export { ActivityItem, activityItemVariants };
export type { VariantProps };