"use client";

import * as React from "react";
import { PanelProvider } from "./PanelContext";

export interface PanelWrapperProps {
  children: React.ReactNode;
  defaultPanelId?: string;
}

/**
 * PanelWrapper component - wraps Panel components with PanelProvider
 * This allows you to control where the context provider is placed in your component tree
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
export const PanelWrapper = React.forwardRef<HTMLDivElement, PanelWrapperProps>(
  ({ children, defaultPanelId }, ref) => {
    return (
      <div ref={ref} className="contents">
        <PanelProvider defaultPanelId={defaultPanelId}>
          {children}
        </PanelProvider>
      </div>
    );
  }
);

PanelWrapper.displayName = "PanelWrapper";
