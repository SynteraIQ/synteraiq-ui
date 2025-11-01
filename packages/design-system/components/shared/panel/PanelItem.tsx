"use client";

import * as React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "../../../utils";
import { usePanelContext } from "./PanelContext";
import type { PanelSize } from "./panel.types";

export interface PanelItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Unique identifier for the panel
   */
  id: string;

  /**
   * Size configuration:
   * - string: Tailwind width classes (e.g., "w-1/2", "sm:w-[300px]", "lg:w-1/3")
   * - number: Proportional flex sizing (e.g., 2 becomes flex-[2])
   * - undefined: Defaults to flex-1 (equal distribution)
   */
  size?: PanelSize;

  /**
   * Label for mobile tab navigation
   */
  label?: string;

  /**
   * Icon for mobile tab navigation
   */
  icon?: LucideIcon;
}

/**
 * PanelItem component - a flexible panel that can be sized using Tailwind classes or flex ratios
 *
 * @example
 * ```tsx
 * // Equal width panels (default)
 * <PanelItem id="panel1" label="Analytics" icon={BarChart}>
 *   <PanelHeader>Analytics</PanelHeader>
 *   <PanelContent>Content</PanelContent>
 * </PanelItem>
 *
 * // Custom width with Tailwind
 * <PanelItem id="panel2" size="w-2/3">
 *   ...
 * </PanelItem>
 *
 * // Responsive width
 * <PanelItem id="panel3" size="sm:w-full md:w-[300px] lg:w-[400px]">
 *   ...
 * </PanelItem>
 *
 * // Proportional sizing
 * <PanelItem id="panel4" size={2}>
 *   ...
 * </PanelItem>
 * ```
 */
export const PanelItem = React.forwardRef<HTMLDivElement, PanelItemProps>(
  ({ id, size, label, icon, className, children, ...props }, ref) => {
    const { registerPanel, unregisterPanel, screenSize } = usePanelContext();

    // Register panel on mount - using useLayoutEffect to ensure registration
    // happens synchronously before parent render (fixes mobile tabs not showing)
    React.useLayoutEffect(() => {
      registerPanel({ id, label, icon, size });

    }, [id, label, icon, size, registerPanel]);

    // Determine size class based on size prop
    const sizeClass = React.useMemo(() => {
      if (size === undefined) {
        // Default: equal distribution
        return "flex-1";
      }

      if (typeof size === "number") {
        // Proportional flex sizing
        return `flex-[${size}]`;
      }

      // String: passthrough Tailwind classes
      return size;
    }, [size]);

    const isMobile = screenSize === "xs" || screenSize === "sm";

    return (
      <div
        ref={ref}
        id={id}
        data-panel-item
        className={cn(
          "flex flex-col h-full overflow-auto min-h-0",
          // Mobile: take full width since we're showing one at a time
          isMobile ? "w-full" : sizeClass,
          // Add min-width to prevent panels from collapsing too much
          !isMobile && "min-w-0",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

PanelItem.displayName = "PanelItem";
