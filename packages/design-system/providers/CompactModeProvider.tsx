'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface CompactModeContextType {
  isCompact: boolean;
  setCompactMode: (compact: boolean) => void;
  autoDetect: boolean;
  setAutoDetect: (auto: boolean) => void;
}

const CompactModeContext = createContext<CompactModeContextType | undefined>(undefined);

interface CompactModeProviderProps {
  children: React.ReactNode;
  defaultCompact?: boolean;
  autoDetect?: boolean;
}

export function CompactModeProvider({ 
  children, 
  defaultCompact = false,
  autoDetect = true 
}: CompactModeProviderProps) {
  const [isCompact, setIsCompact] = useState(defaultCompact);
  const [autoDetectEnabled, setAutoDetectEnabled] = useState(autoDetect);

  useEffect(() => {
    if (!autoDetectEnabled) return;

    const checkScreenSize = () => {
      // Auto-enable compact mode for screens typically found on 14" laptops
      const screenWidth = window.innerWidth;
      const pixelRatio = window.devicePixelRatio;
      
      // Enable compact for:
      // - Screens less than 1920px wide
      // - High DPI screens less than 2560px (typical of laptops)
      const shouldBeCompact = 
        screenWidth < 1920 || 
        (pixelRatio > 1 && screenWidth < 2560) ||
        (screenWidth <= 1536); // 14" laptop typical resolution
      
      setIsCompact(shouldBeCompact);
    };

    // Initial check
    checkScreenSize();

    // Listen for resize events
    window.addEventListener('resize', checkScreenSize);
    
    // Also check on orientation change (for tablets/convertibles)
    window.addEventListener('orientationchange', checkScreenSize);

    return () => {
      window.removeEventListener('resize', checkScreenSize);
      window.removeEventListener('orientationchange', checkScreenSize);
    };
  }, [autoDetectEnabled]);

  // Apply compact class to body element
  useEffect(() => {
    if (isCompact) {
      document.body.classList.add('compact-mode');
    } else {
      document.body.classList.remove('compact-mode');
    }
  }, [isCompact]);

  const value: CompactModeContextType = {
    isCompact,
    setCompactMode: setIsCompact,
    autoDetect: autoDetectEnabled,
    setAutoDetect: setAutoDetectEnabled,
  };

  return (
    <CompactModeContext.Provider value={value}>
      {children}
    </CompactModeContext.Provider>
  );
}

export function useCompactMode() {
  const context = useContext(CompactModeContext);
  
  if (context === undefined) {
    // Return default values if used outside provider
    return {
      isCompact: false,
      setCompactMode: () => {},
      autoDetect: true,
      setAutoDetect: () => {},
    };
  }
  
  return context;
}