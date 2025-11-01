import * as React from "react";
import { cn } from "../../../utils";

export interface PanelFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Whether the footer should stick to the bottom (default: false)
   */
  sticky?: boolean;
}

/**
 * PanelFooter component - footer section for panels
 *
 * Typically used for action buttons or status information
 *
 * @example
 * ```tsx
 * <PanelFooter>
 *   <Button variant="outline">Cancel</Button>
 *   <Button>Save</Button>
 * </PanelFooter>
 *
 * // Sticky footer
 * <PanelFooter sticky>
 *   <Button>Submit</Button>
 * </PanelFooter>
 * ```
 */
export const PanelFooter = React.forwardRef<HTMLDivElement, PanelFooterProps>(
  ({ className, sticky = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        data-panel-footer
        className={cn(
          "flex items-center justify-end gap-2",
          "px-6 py-4",
          "border-t bg-card",
          sticky && "sticky bottom-0",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

PanelFooter.displayName = "PanelFooter";
