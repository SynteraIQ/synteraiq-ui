'use client';

import { cn } from "../../../";
import { IQPanelAction, IQPanelSidebarTab } from "./iq-panel.types";
import { useIqPanel } from "./IqPanelProvider";
import { useEffect, useState } from "react";

interface IQPanelViewProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    quickActions?: IQPanelAction[];
    sidebarTabs?: IQPanelSidebarTab[];
    isSidebarOpenByDefault?: boolean;
    inputPlaceholder?: string;
}

export const IQPanelView = ({ children, quickActions, sidebarTabs, isSidebarOpenByDefault, inputPlaceholder, className, ...props }: IQPanelViewProps) => {
    const { setQuickActions, setSidebarTabs, setIsSidebarOpen, setInputPlaceholder } = useIqPanel();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setQuickActions(quickActions ?? []);
        setSidebarTabs(sidebarTabs ?? []);
        setIsSidebarOpen(isSidebarOpenByDefault ?? true);
        setInputPlaceholder(inputPlaceholder ?? undefined);
        setIsSidebarOpen(isSidebarOpenByDefault ?? true);

        // Set mounted to true after all the state has been set to make sure the children components are only rendered 
        // this is to avoid we defining another tab as default and this being a race condition
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return <div className={cn("animate-in fade-in slide-in-from-bottom-2 duration-300", className)} {...props}>{children}</div>;
};
