"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useScreenSize } from "../../../hooks/use-screen-size";
import type { PanelContextValue, PanelItemConfig } from "./panel.types";

const PanelContext = createContext<PanelContextValue | null>(null);

interface PanelProviderProps {
  children: React.ReactNode;
  defaultPanelId?: string;
}

/**
 * Panel context provider
 * Manages active panel state (mobile only), screen size detection, and panel registration
 *
 * Note: activePanelId is only relevant for mobile (xs/sm) where panels are shown in tabs.
 * On tablet/desktop, all panels are visible simultaneously.
 */
export function PanelProvider({ children, defaultPanelId }: PanelProviderProps) {
  const [panels, setPanels] = useState<PanelItemConfig[]>([]);
  const [activePanelId, setActivePanelId] = useState<string>(defaultPanelId || "");
  const screenSize = useScreenSize();

  // Auto-set first panel as active if none is set (mobile view only)
  useEffect(() => {
    const isMobile = screenSize === "xs" || screenSize === "sm";
    if (isMobile && !activePanelId && panels.length > 0) {
      setActivePanelId(panels[0].id);
    }
  }, [activePanelId, panels, screenSize]);

  const registerPanel = useCallback((config: PanelItemConfig) => {
    setPanels((prev) => {
      // Avoid duplicate registrations
      if (prev.some((p) => p.id === config.id)) {
        return prev;
      }
      return [...prev, config];
    });
  }, []);

  const unregisterPanel = useCallback((id: string) => {
    setPanels((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const value: PanelContextValue = {
    activePanelId,
    setActivePanelId,
    screenSize,
    registerPanel,
    unregisterPanel,
    panels,
  };

  return <PanelContext.Provider value={value}>{children}</PanelContext.Provider>;
}

/**
 * Hook to access panel context
 * @throws Error if used outside PanelProvider
 */
export function usePanelContext() {
  const context = useContext(PanelContext);
  if (!context) {
    throw new Error("usePanelContext must be used within a PanelProvider");
  }
  return context;
}
