'use client';

import { X, Maximize2, Minimize2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../../shared/ui';
import { When } from '../../../shared/conditionals/When';
import { cn } from '../../../../utils/cn';
import { IQPanelSidebarTab } from './iq-panel.types';
import { useIqPanel } from './IqPanelProvider';

interface IQPanelSidebarProps {
    position?: 'left' | 'right';
}

export const IQPanelSidebar = ({ position = 'right' }: IQPanelSidebarProps) => {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const context = useIqPanel();

    // Select the appropriate context values based on position
    const {
        sidebarTabs,
        activeSidebarTab,
        isSidebarOpen,
        setActiveSidebarTab,
        setIsSidebarOpen,
        shouldShowSidebarHeader,
        leftSidebarTabs,
        activeLeftSidebarTab,
        isLeftSidebarOpen,
        setActiveLeftSidebarTab,
        setIsLeftSidebarOpen,
        shouldShowLeftSidebarHeader,
        sidebarWidth
    } = context;

    // Sidebar width classes based on preset (lg = 1024px, must match IQPanelView/IqPanelProvider)
    const sidebarWidthClasses = {
        narrow: "lg:w-[400px] 2xl:w-[450px] 3xl:w-[500px]",
        default: "lg:w-[500px] 2xl:w-[550px] 3xl:w-[600px]",
        wide: "lg:w-[800px] 2xl:w-[900px] 3xl:w-[1000px]"
    };

    // Use the appropriate values based on position
    const tabs = position === 'left' ? leftSidebarTabs : sidebarTabs;
    const activeTab = position === 'left' ? activeLeftSidebarTab : activeSidebarTab;
    const isOpen = position === 'left' ? isLeftSidebarOpen : isSidebarOpen;
    const setActiveTab = position === 'left' ? setActiveLeftSidebarTab : setActiveSidebarTab;
    const setIsOpen = position === 'left' ? setIsLeftSidebarOpen : setIsSidebarOpen;
    const showHeader = position === 'left' ? shouldShowLeftSidebarHeader : shouldShowSidebarHeader;

    const isActive = (tab: IQPanelSidebarTab) => tab === activeTab;

    const handleTabChange = (tab: IQPanelSidebarTab) => {
        setActiveTab(tab);
    };

    const onClose = () => {
        setIsOpen(false);
    };

    // Always render sidebar, but control visibility with CSS classes

    useEffect(() => {
        if (tabs.length > 0 && !activeTab) {
            setActiveTab(tabs[0]);
        }
    }, [tabs]);

    if (!tabs || tabs.length === 0) {
        return null;
    }

    // Don't return null when closed - keep in DOM for animations
    return (
        <>
            {/* Mobile overlay backdrop with fade animation */}
            <div className={cn(
                "fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300",
                isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            )} onClick={onClose} />

            {/* Sidebar with smooth slide animation */}
            <div className={cn(
                "flex flex-col transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.5,1)]",
                // Fullscreen mode
                isFullscreen 
                    ? "fixed inset-0 z-[60] bg-background border-none max-w-none w-full"
                    : cn(
                        // Border based on position
                        position === 'left' ? "border-r" : "border-l",
                        // Desktop: responsive visibility and styling (lg = 1024px)
                        "lg:bg-muted/10 lg:relative lg:shadow-none",
                        "lg:transition-all lg:duration-300 lg:ease-in-out",
                        isOpen
                            ? `${sidebarWidthClasses[sidebarWidth]} lg:translate-x-0 lg:opacity-100`
                            : `lg:w-0 ${position === 'left' ? 'lg:border-r-0' : 'lg:border-l-0'} lg:overflow-hidden lg:opacity-0`,
                        // Mobile: overlay behavior with enhanced animation
                        "bg-background fixed top-0 bottom-0 w-full max-w-md z-50",
                        "shadow-[0_0_50px_rgba(0,0,0,0.3)]",
                        // Position based on prop
                        position === 'left' ? "left-0" : "right-0",
                        // Mobile transform with smooth animation
                        "transform-gpu", // Enable GPU acceleration
                        isOpen
                            ? "translate-x-0"
                            : position === 'left'
                                ? "-translate-x-full lg:translate-x-0"
                                : "translate-x-full lg:translate-x-0"
                    )
            )}>
                {/* Tab Header - Show on desktop based on showHeader, always show close on mobile */}
                <When condition={showHeader}>
                    <div className="bg-background border-b">
                        <div className="flex items-center justify-between px-3 py-2">
                            <div className="flex gap-0.5">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => handleTabChange(tab)}
                                        className={cn(
                                            "px-2.5 py-1.5 text-xs font-medium transition-colors relative",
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
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setIsFullscreen(!isFullscreen)}
                                    className="h-5 w-5 p-0 hover:bg-muted rounded transition-colors"
                                    title={isFullscreen ? "Exit fullscreen" : "Expand fullscreen"}
                                >
                                    {isFullscreen ? (
                                        <Minimize2 className="h-3.5 w-3.5" />
                                    ) : (
                                        <Maximize2 className="h-3.5 w-3.5" />
                                    )}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => { setIsFullscreen(false); onClose(); }}
                                    className="h-5 w-5 p-0 hover:bg-muted rounded transition-colors"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </When>

                {/* Mobile-only close button when header is hidden */}
                <When condition={!showHeader}>
                    <div className="lg:hidden bg-background border-b px-3 py-2">
                        <div className="flex justify-end gap-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setIsFullscreen(!isFullscreen)}
                                className="h-5 w-5 p-0 hover:bg-muted rounded transition-colors"
                                title={isFullscreen ? "Exit fullscreen" : "Expand fullscreen"}
                            >
                                {isFullscreen ? (
                                    <Minimize2 className="h-3.5 w-3.5" />
                                ) : (
                                    <Maximize2 className="h-3.5 w-3.5" />
                                )}
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => { setIsFullscreen(false); onClose(); }}
                                className="h-5 w-5 p-0 hover:bg-muted rounded transition-colors"
                            >
                                <X className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    </div>
                </When>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto">
                    <div className={cn(
                        "p-3",
                        isFullscreen && "max-w-5xl mx-auto w-full"
                    )}>
                        {activeTab?.component}
                    </div>
                </div>
            </div>
        </>
    );
};

export default IQPanelSidebar;
