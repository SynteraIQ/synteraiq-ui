'use client';

import { useState, useEffect } from 'react';

/**
 * Hook to detect if compact mode should be enabled
 * Compact mode is optimized for smaller screens (14" laptops)
 */
export function useCompactMode() {
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    // Check screen size and pixel density
    const checkCompactMode = () => {
      // Enable compact mode for screens smaller than 1920px width
      // or screens with high pixel density (typically laptops)
      const shouldBeCompact = 
        window.innerWidth < 1920 || 
        (window.devicePixelRatio > 1 && window.innerWidth < 2560);
      
      setIsCompact(shouldBeCompact);
    };

    // Check on mount
    checkCompactMode();

    // Check on resize
    window.addEventListener('resize', checkCompactMode);
    
    return () => window.removeEventListener('resize', checkCompactMode);
  }, []);

  return isCompact;
}

/**
 * Hook to get compact mode classes based on component type
 */
export function useCompactClasses(componentType: 'padding' | 'text' | 'spacing' | 'all' = 'all') {
  const isCompact = useCompactMode();

  if (!isCompact) return '';

  const classes = {
    padding: 'compact-padding',
    text: 'compact-text',
    spacing: 'compact-spacing',
    all: 'compact-mode'
  };

  return classes[componentType];
}