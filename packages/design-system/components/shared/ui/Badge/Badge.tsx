import React from 'react';
import { Badge as ShadcnBadge, badgeVariants as shadcnBadgeVariants } from '../../../../shadcn/badge';
import { cn } from "../../../../utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info' | 'primary';
}

export const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    // Map custom variants to CSS variable-based styles
    const customVariantClasses: Record<string, string> = {
      success: "border-transparent bg-success/10 text-success hover:bg-success/20",
      warning: "border-transparent bg-warning/10 text-warning hover:bg-warning/20",
      info: "border-transparent bg-info/10 text-info hover:bg-info/20",
      primary: "border-transparent bg-primary/10 text-primary hover:bg-primary/20",
    };

    // Check if it's a custom variant
    if (variant in customVariantClasses) {
      return (
        <div
          ref={ref}
          className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
            customVariantClasses[variant],
            className
          )}
          {...props}
        />
      );
    }

    // Use ShadcnBadge for existing variants (default, secondary, destructive, outline)
    // Note: ShadcnBadge doesn't support ref forwarding, so we need to wrap it
    const shadcnVariant = variant as 'default' | 'secondary' | 'destructive' | 'outline';
    return (
      <ShadcnBadge
        className={className}
        variant={shadcnVariant}
        {...props}
      />
    );
  }
);

Badge.displayName = 'Badge';

// Re-export for compatibility
export const badgeVariants = shadcnBadgeVariants;