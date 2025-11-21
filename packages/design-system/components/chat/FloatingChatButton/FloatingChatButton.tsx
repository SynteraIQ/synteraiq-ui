'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '../../../utils';

export interface FloatingChatButtonProps {
  /**
   * Callback when button is clicked
   */
  onClick?: () => void;
  
  /**
   * Whether chat is currently open (to auto-hide button)
   */
  isOpen?: boolean;
  
  /**
   * Whether chat feature is enabled
   */
  enabled?: boolean;
  
  /**
   * Custom className for styling
   */
  className?: string;
  
  /**
   * Custom icon component
   */
  icon?: React.ReactNode;
  
  /**
   * Custom label text
   */
  label?: string;
}

/**
 * Smart Floating AI Chat Button
 * 
 * **Ultra Simple - Works everywhere!**
 * 
 * Just drop it in your layout and it works on ALL pages:
 * - Regular pages ✅
 * - Pages with pagination ✅
 * - Any page ✅
 * 
 * **Usage:**
 * ```tsx
 * <FloatingChatButton 
 *   onClick={() => openChat()}
 *   isOpen={isChatOpen}
 * />
 * ```
 * 
 * Automatically hides when `isOpen={true}`
 */
export const FloatingChatButton: React.FC<FloatingChatButtonProps> = ({
  onClick,
  isOpen = false,
  enabled = true,
  className,
  icon,
  label = 'Ask AI',
}) => {
  // Simple: hide if disabled or chat is open
  if (!enabled || isOpen) {
    return null;
  }

  return (
    <button
      onClick={onClick}
      type="button"
      className={cn(
        // Responsive positioning - closer to edge on mobile, more space on desktop
        "fixed right-4 bottom-4 md:right-6 md:bottom-6 z-[9999]",
        // Responsive size - slightly smaller on mobile, standard on desktop
        "w-12 h-12 md:w-14 md:h-14 rounded-full",
        "flex items-center justify-center",
        // Responsive shadow - less prominent on mobile to save space
        "shadow-md md:shadow-lg hover:shadow-xl",
        "transition-all duration-300",
        // Subtle hover effect - less dramatic on touch devices
        "hover:scale-105 md:hover:scale-110 active:scale-95",
        "animate-in fade-in slide-in-from-bottom-4",
        // Purple gradient
        "bg-gradient-to-r from-purple-500 to-purple-600",
        "text-white",
        "hover:from-purple-600 hover:to-purple-700",
        // Accessibility
        "focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2",
        "cursor-pointer",
        // Touch-friendly - prevent iOS zoom on double tap
        "touch-manipulation",
        className
      )}
      title={label}
      aria-label={label}
    >
      {icon || <Sparkles className="w-5 h-5 md:w-6 md:h-6" />}
    </button>
  );
};
