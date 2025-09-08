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
            {/* Mobile overlay backdrop - only shows on mobile when sidebar is open */}
            <div
                className="fixed inset-0 bg-black/50 z-40 sm:hidden"
                onClick={onClose}
            />

            {/* Sidebar Panel */}
            <div className={cn(
                "bg-background flex flex-col transition-transform duration-300",
                // Desktop styles (sm and above) - part of flex layout
                "sm:w-[35%] sm:min-w-[380px] sm:max-w-[520px] sm:relative sm:border-l sm:bg-muted/10",
                // Mobile styles (below sm) - absolute overlay
                "fixed inset-y-0 right-0 w-[85%] max-w-sm z-50 shadow-xl",
                "sm:z-auto sm:shadow-none",
                "border-l"
            )}>
            {/* Tab Header */}
            <When condition={shouldShowSidebarHeader}>
                <div className="bg-background border-b ">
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
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            className="h-6 w-6 p-0 hover:bg-muted rounded transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </Button>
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
