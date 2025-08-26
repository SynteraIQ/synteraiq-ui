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

    if (!isSidebarOpen) {
        return null;
    }

    useEffect(() => {
        if (sidebarTabs.length > 0 && !activeSidebarTab) {
            setActiveSidebarTab(sidebarTabs[0]);
        }
    }, [sidebarTabs]);

    if (!sidebarTabs || sidebarTabs.length === 0) {
        return null;
    }

    return (
        <div className={cn("w-[35%] min-w-[380px] max-w-[520px] border-l bg-muted/10 flex flex-col")}>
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
                        {isSidebarOpen && (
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
    );
};

export default IQPanelSidebar;
