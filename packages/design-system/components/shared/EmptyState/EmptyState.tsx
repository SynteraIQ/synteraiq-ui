import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../utils";
import { FileText, Inbox, Search, FolderOpen, Users, CheckCircle, type LucideIcon } from "lucide-react";

const emptyStateVariants = cva(
  "flex flex-col items-center justify-center text-center",
  {
    variants: {
      size: {
        sm: "p-8 gap-2",
        md: "p-12 gap-3",
        lg: "p-16 gap-4",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export type EmptyStateType =
  | "default"
  | "no-data"
  | "no-results"
  | "no-proposals"
  | "no-approvals"
  | "no-projects"
  | "success";

export interface EmptyStateProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof emptyStateVariants> {
  /**
   * Preset type for common empty states
   */
  type?: EmptyStateType;
  /**
   * Custom icon component (overrides type icon)
   */
  icon?: LucideIcon;
  /**
   * Icon size in pixels
   */
  iconSize?: number;
  /**
   * Primary title text
   */
  title?: string;
  /**
   * Secondary description text
   */
  description?: string;
  /**
   * Action element (typically a Button)
   */
  action?: React.ReactNode;
  /**
   * Size variant
   */
  size?: "sm" | "md" | "lg";
}

const typeConfig: Record<EmptyStateType, { icon: LucideIcon; title: string; description: string }> = {
  default: {
    icon: Inbox,
    title: "No data available",
    description: "There's nothing to display here yet",
  },
  "no-data": {
    icon: FolderOpen,
    title: "No data found",
    description: "No items match your current filters",
  },
  "no-results": {
    icon: Search,
    title: "No results found",
    description: "Try adjusting your search or filters",
  },
  "no-proposals": {
    icon: FileText,
    title: "No proposals yet",
    description: "Create your first proposal to get started",
  },
  "no-approvals": {
    icon: CheckCircle,
    title: "No approvals pending",
    description: "You have no pending approvals at this time",
  },
  "no-projects": {
    icon: FolderOpen,
    title: "No projects found",
    description: "Create or upload projects to get started",
  },
  success: {
    icon: CheckCircle,
    title: "All done!",
    description: "You're all caught up",
  },
};

/**
 * EmptyState component for displaying placeholder content when no data is available.
 *
 * @example
 * ```tsx
 * // Using preset types
 * <EmptyState type="no-proposals" />
 * <EmptyState type="no-approvals" />
 *
 * // Custom content
 * <EmptyState
 *   icon={FileText}
 *   title="No proposals yet"
 *   description="Create your first proposal to get started"
 *   action={<Button>Create Proposal</Button>}
 * />
 *
 * // With different sizes
 * <EmptyState type="no-results" size="sm" />
 * ```
 */
const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({
    className,
    type = "default",
    icon: CustomIcon,
    iconSize = 40,
    title: customTitle,
    description: customDescription,
    action,
    size,
    ...props
  }, ref) => {
    const config = typeConfig[type];
    const Icon = CustomIcon || config.icon;
    const title = customTitle || config.title;
    const description = customDescription || config.description;

    return (
      <div
        ref={ref}
        className={cn(emptyStateVariants({ size }), className)}
        {...props}
      >
        <Icon
          className="text-muted-foreground/30"
          style={{ width: iconSize, height: iconSize }}
        />
        <div className="space-y-1">
          <h3 className="text-sm font-medium text-foreground">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {description}
          </p>
        </div>
        {action && (
          <div className="mt-2">
            {action}
          </div>
        )}
      </div>
    );
  }
);

EmptyState.displayName = "EmptyState";

export { EmptyState, emptyStateVariants };
