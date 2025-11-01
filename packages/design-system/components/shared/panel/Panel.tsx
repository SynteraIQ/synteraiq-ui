"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../utils";
import { usePanelContext } from "./PanelContext";
import type { PanelVariant } from "./panel.types";

const panelVariants = cva(
  "w-full h-full flex flex-col",
  {
    variants: {
      variant: {
        default: "",
        bordered: "border rounded-lg",
        separated: "gap-4",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface PanelHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

/**
 * PanelHeader component - global header for the entire Panel container
 * This header appears above all panel items and is fixed at the top
 *
 * @example
 * ```tsx
 * <Panel>
 *   <PanelHeader>
 *     <nav>Global navigation here</nav>
 *   </PanelHeader>
 *   <PanelItem>...</PanelItem>
 * </Panel>
 * ```
 */
export const PanelHeader = React.forwardRef<HTMLDivElement, PanelHeaderProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        data-panel-header
        className={cn(
          "flex-shrink-0",
          "bg-background",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

PanelHeader.displayName = "PanelHeader";

export interface PanelProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof panelVariants> {}

/**
 * Panel container component that adapts to screen size
 *
 * Layout behavior:
 * - Desktop (lg+): Horizontal flex layout with all panels visible
 * - Tablet (md): Grid layout with panels side-by-side or stacked
 * - Mobile (xs/sm): Tab-based navigation showing one panel at a time
 *
 * Note: Must be wrapped with PanelWrapper to provide context
 *
 * @example
 * ```tsx
 * <PanelWrapper defaultPanelId="analytics">
 *   <Panel variant="separated">
 *     <PanelHeader>
 *       <nav>Global header</nav>
 *     </PanelHeader>
 *     <PanelItem id="analytics" size="w-2/3" icon={BarChart} label="Analytics">
 *       <PanelItemHeader>Analytics</PanelItemHeader>
 *       <PanelContent>Content here</PanelContent>
 *     </PanelItem>
 *     <PanelItem id="team" size="w-1/3" icon={Users} label="Team">
 *       <PanelItemHeader>Team</PanelItemHeader>
 *       <PanelContent>Content here</PanelContent>
 *     </PanelItem>
 *   </Panel>
 * </PanelWrapper>
 * ```
 */
export const Panel = React.forwardRef<HTMLDivElement, PanelProps>(
  ({ className, variant, children, ...props }, ref) => {
    // Separate PanelHeader from PanelItems
    let panelHeader: React.ReactNode = null;
    const panelItems: React.ReactNode[] = [];

    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child) && child.type === PanelHeader) {
        panelHeader = child;
      } else {
        panelItems.push(child);
      }
    });

    return (
      <div
        ref={ref}
        className={cn("flex flex-col h-screen", className)}
        {...props}
      >
        {panelHeader}
        <PanelLayout variant={variant ?? undefined} className="flex-1 min-h-0">
          {panelItems}
        </PanelLayout>
      </div>
    );
  }
);

Panel.displayName = "Panel";

/**
 * Internal component that handles responsive layout
 */
const PanelLayout: React.FC<
  React.HTMLAttributes<HTMLDivElement> & { variant?: PanelVariant }
> = ({ className, variant, children, ...props }) => {
  const { screenSize, panels, activePanelId, setActivePanelId } = usePanelContext();

  const isMobile = screenSize === "xs" || screenSize === "sm";

  if (isMobile) {
    // Mobile: Tab-based navigation with single visible panel
    return (
      <div
        className={cn(panelVariants({ variant }), "h-full min-h-0", className)}
        {...props}
      >
        {/* Mobile Tab Navigation */}
        <div key={`tabs-${panels.length}`} className="flex border-b bg-muted/50">
          {panels.map((panel) => {
            const Icon = panel.icon;
            const isActive = panel.id === activePanelId;

            return (
              <button
                key={panel.id}
                onClick={() => setActivePanelId(panel.id)}
                className={cn(
                  "flex-1 flex flex-col items-center justify-center gap-1 py-3 px-2",
                  "text-xs font-medium transition-colors",
                  "border-b-2",
                  isActive
                    ? "border-primary text-primary bg-background"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {Icon && <Icon className="h-4 w-4" />}
                {panel.label && <span className="truncate">{panel.label}</span>}
              </button>
            );
          })}
        </div>

        {/* Mobile Panel Content - Keep all panels mounted */}
        <div className="flex-1 overflow-hidden relative">
          {React.Children.map(children, (child) => {
            if (React.isValidElement<{ id: string }>(child)) {
              const childId = child.props.id;
              const isActive = childId === activePanelId;

              return (
                <div
                  key={childId}
                  className={cn(
                    "absolute inset-0 h-full transition-all duration-200",
                    isActive
                      ? "opacity-100 translate-x-0 pointer-events-auto"
                      : "opacity-0 translate-x-4 pointer-events-none"
                  )}
                >
                  {child}
                </div>
              );
            }
            return null;
          })}
        </div>
      </div>
    );
  }

  // Desktop/Tablet: All panels visible in flex layout
  return (
    <div
      className={cn(
        panelVariants({ variant }),
        "min-h-0",
        // Desktop: horizontal flex with borders between panels
        "lg:flex-row lg:[&>*:not(:last-child)]:border-r",
        // Tablet: depends on number of panels
        panels.length <= 2
          ? "md:flex-row md:[&>*:not(:last-child)]:border-r"
          : "md:flex-col md:[&>*:not(:last-child)]:border-b",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

PanelLayout.displayName = "PanelLayout";
