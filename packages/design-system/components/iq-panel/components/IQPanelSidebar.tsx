'use client';

import { X } from 'lucide-react';
import { useEffect } from 'react';
import { Button, When } from '../../';
import { cn } from '../../../utils/cn';
import { IQPanelSidebarTab } from './iq-panel.types';
import { useIqPanel } from './IqPanelProvider';

export const IQPanelSidebar = () => {
    const {
        sidebarTabs,
        activeSidebarTab,
        isSidebarOpen,
        setActiveSidebarTab,
        setIsSidebarOpen,
        shouldShowSidebarHeader = true
    } = useIqPanel();

    const isActive = (tab: IQPanelSidebarTab) => tab === activeSidebarTab;

    const handleTabChange = (tab: IQPanelSidebarTab) => {
        setActiveSidebarTab(tab);
    };

    const onClose = () => {
        setIsSidebarOpen(false);
    };

    // Always render sidebar, but control visibility with CSS classes

    useEffect(() => {
        if (sidebarTabs.length > 0 && !activeSidebarTab) {
            setActiveSidebarTab(sidebarTabs[0]);
        }
    }, [sidebarTabs]);

    if (!sidebarTabs || sidebarTabs.length === 0) {
        return null;
    }

    if (!isSidebarOpen) {
        return null;
    }

    return (
        <>
            {/* Mobile overlay backdrop */}
            <div className={cn(
                "fixed inset-0 bg-black/50 z-40 lg:hidden",
                isSidebarOpen ? "block" : "hidden"
            )} onClick={onClose} />

            {/* Sidebar */}
            <div className={cn(
                "flex flex-col border-l transition-all duration-300 ease-in-out",
                // Desktop: responsive visibility and styling
                "lg:bg-muted/10 lg:relative lg:shadow-none",
                isSidebarOpen
                    ? "lg:w-[35%] lg:min-w-[380px] lg:max-w-[520px] lg:translate-x-0"
                    : "lg:w-0 lg:min-w-0 lg:max-w-0 lg:border-l-0 lg:overflow-hidden",
                // Mobile: overlay behavior
                "bg-background fixed right-0 top-0 bottom-0 w-full max-w-md z-50 shadow-lg",
                // Mobile transform
                isSidebarOpen
                    ? "translate-x-0"
                    : "translate-x-full lg:translate-x-0"
            )}>
                {/* Tab Header */}
                <When condition={shouldShowSidebarHeader}>
                    <div className="bg-background border-b">
                        <div className="flex items-center justify-between p-4 pb-0">
                            <div className="flex gap-1">
                                {sidebarTabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => handleTabChange(tab)}
                                        className={cn(
                                            "px-3 py-2 text-sm font-medium transition-colors relative",
                                            isActive(tab)
                                                ? "text-foreground"
                                                : "text-muted-foreground hover:text-foreground"
                                        )}
                                    >
                                        {tab.label}
                                        {isActive(tab) && (
                                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                                        )}
                                    </button>
                                ))}
                            </div>
                            {(isSidebarOpen || shouldShowSidebarHeader) && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={onClose}
                                    className="h-6 w-6 p-0 hover:bg-muted rounded transition-colors"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                </When>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto">
                    <div className="p-4">
                        {activeSidebarTab?.component}
                    </div>
                </div>
            </div>
        </>
    );
};

export default IQPanelSidebar;
