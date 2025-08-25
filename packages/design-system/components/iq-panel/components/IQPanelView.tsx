'use client';

import { cn } from "../../../";
import { IQPanelAction, IQPanelSidebarTab } from "./iq-panel.types";
import { useIqPanel } from "./IqPanelProvider";
import { useEffect } from "react";

interface IQPanelViewProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    quickActions?: IQPanelAction[];
    sidebarTabs?: IQPanelSidebarTab[];
    isSidebarOpenByDefault?: boolean;
    inputPlaceholder?: string;
}

export const IQPanelView = ({ children, quickActions, sidebarTabs, isSidebarOpenByDefault, inputPlaceholder, className, ...props }: IQPanelViewProps) => {
    const { setQuickActions, setSidebarTabs, setIsSidebarOpen, setInputPlaceholder } = useIqPanel();

    useEffect(() => {
        setQuickActions(quickActions ?? []);
        setSidebarTabs(sidebarTabs ?? []);
        setIsSidebarOpen(isSidebarOpenByDefault ?? true);
        setInputPlaceholder(inputPlaceholder ?? undefined);
    }, []);




    return <div className={cn("animate-in fade-in slide-in-from-bottom-2 duration-300", className)} {...props}>{children}</div>;
};
