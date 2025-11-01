import * as React from "react";
import { cn } from "../../../utils";


export const PanelContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        data-panel-content
        className={cn(
          "flex-1 px-6 py-4",
          "overflow-y-auto",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

PanelContent.displayName = "PanelContent";
