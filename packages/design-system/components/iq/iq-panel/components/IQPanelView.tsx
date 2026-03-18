'use client';

import React, { useEffect, useState } from "react";
import { cn } from "../../../../utils";
import { IQPanelAction, IQPanelSidebarTab } from "./iq-panel.types";
import { useIqPanel, SidebarWidthPreset } from "./IqPanelProvider";

interface IQPanelViewProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    sidebarTabs?: IQPanelSidebarTab[];
    isSidebarOpenByDefault?: boolean;
    leftSidebarTabs?: IQPanelSidebarTab[];
    isLeftSidebarOpenByDefault?: boolean;
    inputPlaceholder?: string;
    shouldShowSidebarHeader?: boolean;
    shouldShowLeftSidebarHeader?: boolean;
    showChat?: boolean;
    bottomComponent?: React.ReactNode;
    /** Sidebar width preset: 'narrow' (400-500px), 'default' (500-600px), 'wide' (800-1000px) */
    sidebarWidth?: SidebarWidthPreset;
}

export const IQPanelView = ({
    children,
    sidebarTabs,
    isSidebarOpenByDefault,
    leftSidebarTabs,
    isLeftSidebarOpenByDefault,
    inputPlaceholder,
    shouldShowSidebarHeader = true,
    shouldShowLeftSidebarHeader = true,
    showChat = true,
    bottomComponent,
    sidebarWidth = 'default',
    className,
    // Filter out non-DOM props that may be passed from parent components
    // @ts-expect-error - quickActions may be passed but should not go to DOM
    quickActions: _quickActions,
    ...props
}: IQPanelViewProps) => {
    const {
        setSidebarTabs,
        setIsSidebarOpen,
        setLeftSidebarTabs,
        setIsLeftSidebarOpen,
        setInputPlaceholder,
        setShouldShowSidebarHeader,
        setShouldShowLeftSidebarHeader,
        setShowChatEnabled,
        setBottomComponent,
        setSidebarWidth
    } = useIqPanel();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setSidebarTabs(sidebarTabs ?? []);
        setLeftSidebarTabs(leftSidebarTabs ?? []);
        setInputPlaceholder(inputPlaceholder ?? undefined);
        setShouldShowSidebarHeader(shouldShowSidebarHeader);
        setShouldShowLeftSidebarHeader(shouldShowLeftSidebarHeader);
        setShowChatEnabled(showChat);
        setBottomComponent(bottomComponent ?? undefined);
        setSidebarWidth(sidebarWidth);

        // Handle sidebar state with responsive behavior
        if (typeof window !== 'undefined') {
            const isDesktop = window.innerWidth >= 1024; // lg breakpoint (must match IQPanelSidebar and IqPanelProvider)
            if (isDesktop) {
                // On desktop: always open right sidebar by default, left sidebar based on prop
                setIsSidebarOpen(true);
                setIsLeftSidebarOpen(isLeftSidebarOpenByDefault ?? false);
            } else {
                // On mobile: always close both sidebars by default
                setIsSidebarOpen(false);
                setIsLeftSidebarOpen(false);
            }
        } else {
            // SSR fallback: use the props
            setIsSidebarOpen(isSidebarOpenByDefault ?? false);
            setIsLeftSidebarOpen(isLeftSidebarOpenByDefault ?? false);
        }

        // Set mounted to true after all the state has been set to make sure the children components are only rendered
        // this is to avoid we defining another tab as default and this being a race condition
        setMounted(true);
    }, [
        sidebarTabs,
        leftSidebarTabs,
        inputPlaceholder,
        bottomComponent,
        isSidebarOpenByDefault,
        isLeftSidebarOpenByDefault,
        shouldShowSidebarHeader,
        shouldShowLeftSidebarHeader,
        showChat,
        sidebarWidth,
        setSidebarTabs,
        setLeftSidebarTabs,
        setInputPlaceholder,
        setBottomComponent,
        setIsSidebarOpen,
        setIsLeftSidebarOpen,
        setShouldShowSidebarHeader,
        setShouldShowLeftSidebarHeader,
        setShowChatEnabled,
        setSidebarWidth
    ]);

    if (!mounted) return null;

    // Check if first child is PlaybookSubNav to handle special positioning
    const childrenArray = React.Children.toArray(children);
    const firstChild = childrenArray[0];
    const isFirstChildPlaybookSubNav = React.isValidElement(firstChild) && 
        firstChild.type && 
        (firstChild.type as any).displayName === 'PlaybookSubNav';

    if (isFirstChildPlaybookSubNav) {
        // Render PlaybookSubNav outside padding, then content with padding
        return (
            <>
                {firstChild}
                <div className={cn("px-4 py-3 space-y-2.5", className)} {...props}>
                    {childrenArray.slice(1)}
                </div>
            </>
        );
    }

    return (
        <div className={cn("px-4 py-3 space-y-2.5", className)} {...props}>
            {children}
        </div>
    );
};
