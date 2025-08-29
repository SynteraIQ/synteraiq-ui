'use client';

import React, { useEffect, useState } from 'react';
import { Monitor, Laptop, Smartphone, Settings2 } from 'lucide-react';
import { useCompactMode } from '../providers/CompactModeProvider';
import { cn } from '../utils';

type DensityMode = 'comfortable' | 'compact' | 'dense';

interface CompactModeToggleProps {
  showLabel?: boolean;
  className?: string;
  variant?: 'dropdown' | 'inline';
}

export function CompactModeToggle({ 
  showLabel = false, 
  className,
  variant = 'dropdown'
}: CompactModeToggleProps) {
  const { isCompact, setCompactMode, autoDetect, setAutoDetect } = useCompactMode();
  const [densityMode, setDensityMode] = useState<DensityMode>('comfortable');
  const [mounted, setMounted] = useState(false);

  // Load saved preference from localStorage
  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('ui-density');
    if (saved) {
      const { mode, autoDetect: savedAuto } = JSON.parse(saved);
      setDensityMode(mode as DensityMode);
      setAutoDetect(savedAuto);
      
      // Apply the saved mode
      if (!savedAuto) {
        switch (mode) {
          case 'comfortable':
            setCompactMode(false);
            document.body.classList.remove('dense-mode');
            break;
          case 'compact':
            setCompactMode(true);
            document.body.classList.remove('dense-mode');
            break;
          case 'dense':
            setCompactMode(true);
            document.body.classList.add('dense-mode');
            break;
        }
      }
    } else {
      // Set initial mode based on current state
      if (isCompact) {
        setDensityMode('compact');
      }
    }
  }, []);

  // Save preference to localStorage
  const handleModeChange = (mode: DensityMode) => {
    setDensityMode(mode);
    setAutoDetect(false); // Disable auto-detect when manually selecting
    
    // Apply the mode
    switch (mode) {
      case 'comfortable':
        setCompactMode(false);
        document.body.classList.remove('dense-mode');
        break;
      case 'compact':
        setCompactMode(true);
        document.body.classList.remove('dense-mode');
        break;
      case 'dense':
        setCompactMode(true);
        document.body.classList.add('dense-mode');
        break;
    }
    
    // Save to localStorage
    localStorage.setItem('ui-density', JSON.stringify({
      mode,
      autoDetect: false
    }));
  };

  const handleAutoDetectToggle = () => {
    const newAutoDetect = !autoDetect;
    setAutoDetect(newAutoDetect);
    
    // Save to localStorage
    localStorage.setItem('ui-density', JSON.stringify({
      mode: densityMode,
      autoDetect: newAutoDetect
    }));
  };

  // Keyboard shortcut
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ctrl/Cmd + Shift + D for density toggle
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        // Cycle through modes
        const modes: DensityMode[] = ['comfortable', 'compact', 'dense'];
        const currentIndex = modes.indexOf(densityMode);
        const nextIndex = (currentIndex + 1) % modes.length;
        handleModeChange(modes[nextIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [densityMode]);

  if (!mounted) return null;

  const getModeIcon = (mode: DensityMode) => {
    switch (mode) {
      case 'comfortable':
        return <Monitor className="h-4 w-4" />;
      case 'compact':
        return <Laptop className="h-4 w-4" />;
      case 'dense':
        return <Smartphone className="h-4 w-4" />;
    }
  };

  const getModeLabel = (mode: DensityMode) => {
    switch (mode) {
      case 'comfortable':
        return 'Comfortable';
      case 'compact':
        return 'Compact';
      case 'dense':
        return 'Dense';
    }
  };

  // Simple inline toggle buttons
  return (
    <div className={cn("flex items-center gap-1 p-0.5 bg-muted/50 rounded-lg", className)}>
      {(['comfortable', 'compact', 'dense'] as DensityMode[]).map((mode) => (
        <button
          key={mode}
          onClick={() => handleModeChange(mode)}
          className={cn(
            "p-1.5 rounded transition-all",
            densityMode === mode && !autoDetect
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-background/50"
          )}
          title={`${getModeLabel(mode)} (${mode === 'comfortable' ? 'Normal spacing' : mode === 'compact' ? 'Optimized for laptops' : 'Maximum content'}) - Ctrl+Shift+D`}
        >
          {getModeIcon(mode)}
        </button>
      ))}
      {autoDetect && (
        <div className="px-1.5 text-[10px] text-muted-foreground">
          Auto
        </div>
      )}
    </div>
  );
}