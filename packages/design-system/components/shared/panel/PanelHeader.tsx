import * as React from "react";
import { cn } from "../../../utils";

export interface PanelItemHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Optional action buttons or elements to display on the right side
   */
  action?: React.ReactNode;
}

/**
 * PanelItemHeader component - semantic header section for individual panel items
 *
 * @example
 * ```tsx
 * <PanelItemHeader action={<Button size="sm">Action</Button>}>
 *   <h2 className="text-lg font-semibold">Panel Title</h2>
 *   <p className="text-sm text-muted-foreground">Panel description</p>
 * </PanelItemHeader>
 * ```
 */
export const PanelItemHeader = React.forwardRef<HTMLDivElement, PanelItemHeaderProps>(
  ({ className, action, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        data-panel-item-header
        className={cn(
          "flex items-start justify-between gap-4",
          "px-6 py-4",
          "border-b bg-card",
          className
        )}
        {...props}
      >
        <div className="flex-1 space-y-1">{children}</div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    );
  }
);

PanelItemHeader.displayName = "PanelItemHeader";

/**
 * PanelTitle component - for consistent panel item header titles
 *
 * @example
 * ```tsx
 * <PanelItemHeader>
 *   <PanelTitle>Analytics Dashboard</PanelTitle>
 *   <PanelDescription>View your key metrics</PanelDescription>
 * </PanelItemHeader>
 * ```
 */
export const PanelTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => {
  return (
    <h3
      ref={ref}
      className={cn("text-lg font-semibold leading-none text-foreground", className)}
      {...props}
    />
  );
});

PanelTitle.displayName = "PanelTitle";

/**
 * PanelDescription component - for consistent panel header descriptions
 */
export const PanelDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
});

PanelDescription.displayName = "PanelDescription";
