'use client';

import React from 'react';
import { cn } from '../../../utils/cn';
import { LucideIcon } from 'lucide-react';

export interface ChatChipProps {
  /**
   * The text label displayed on the chip
   */
  label: string;

  /**
   * Optional icon to display before the label
   */
  icon?: LucideIcon;

  /**
   * Click handler
   */
  onClick?: () => void;

  /**
   * Disabled state
   */
  disabled?: boolean;

  /**
   * Variant style
   * - default: Google-style light background
   * - primary: Highlighted chip with primary color
   * - outline: Border only
   */
  variant?: 'default' | 'primary' | 'outline';

  /**
   * Size variant
   */
  size?: 'sm' | 'md' | 'lg';

  /**
   * Additional class names
   */
  className?: string;
}

/**
 * ChatChip Component
 *
 * Google-style suggestion chip for chat interfaces.
 * Reusable across all chat contexts (IQPanel, sidebars, etc.)
 *
 * Features:
 * - Google Gemini-inspired design
 * - Subtle backgrounds with soft shadows
 * - Smooth hover/active states
 * - Optional icons
 * - Multiple variants and sizes
 *
 * Usage:
 * ```tsx
 * <ChatChip
 *   label="Analyze projects"
 *   icon={Sparkles}
 *   onClick={handleClick}
 * />
 * ```
 */
export const ChatChip: React.FC<ChatChipProps> = ({
  label,
  icon: Icon,
  onClick,
  disabled = false,
  variant = 'default',
  size = 'md',
  className,
}) => {
  const baseStyles = cn(
    // Base structure
    'inline-flex items-center gap-1.5 whitespace-nowrap flex-shrink-0',
    'font-medium transition-all duration-200',
    'rounded-full cursor-pointer',

    // Disabled state
    disabled && 'opacity-50 cursor-not-allowed pointer-events-none',

    // Size variants - increased for better readability at 100% zoom
    size === 'sm' && 'px-3 py-1.5 text-[13px] h-8',
    size === 'md' && 'px-3.5 py-2 text-sm h-9',
    size === 'lg' && 'px-4 py-2.5 text-base h-10',
  );

  const variantStyles = {
    // Google Gemini style - light, subtle
    default: cn(
      'bg-muted/40 hover:bg-muted/60 active:bg-muted/80',
      'border border-border/30 hover:border-border/50',
      'shadow-sm hover:shadow-md',
      'text-foreground/90 hover:text-foreground'
    ),

    // Primary highlight - for featured suggestions
    primary: cn(
      'bg-primary/10 hover:bg-primary/20 active:bg-primary/30',
      'border border-primary/30 hover:border-primary/50',
      'shadow-sm hover:shadow-md',
      'text-primary hover:text-primary'
    ),

    // Outline only - minimal
    outline: cn(
      'bg-transparent hover:bg-muted/30 active:bg-muted/50',
      'border border-border/50 hover:border-border/80',
      'text-foreground/80 hover:text-foreground'
    ),
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(baseStyles, variantStyles[variant], className)}
      type="button"
    >
      {Icon && <Icon className={cn(
        'flex-shrink-0',
        size === 'sm' && 'h-3.5 w-3.5',
        size === 'md' && 'h-4 w-4',
        size === 'lg' && 'h-4.5 w-4.5'
      )} />}
      <span>{label}</span>
    </button>
  );
};

export default ChatChip;
