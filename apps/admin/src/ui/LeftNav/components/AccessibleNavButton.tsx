'use client';

import { Button } from '@synteraiq/design-system';
import { getFocusClass, getHoverClass } from '../utils/animations';

interface AccessibleNavButtonProps {
  variant?: 'default' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon' | 'xs';
  className?: string;
  onClick: () => void;
  isActive: boolean;
  label: string;
  navKey: string;
  icon?: React.ReactNode;
  collapsed?: boolean;
  disabled?: boolean;
  title?: string;
  children?: React.ReactNode;
}

/**
 * Accessible navigation button with ARIA labels and keyboard support
 * Wraps design system Button with navigation-specific enhancements
 */
export function AccessibleNavButton({
  variant,
  size = 'sm',
  className = '',
  onClick,
  isActive,
  label,
  navKey,
  icon,
  collapsed = false,
  disabled = false,
  title,
  children,
}: AccessibleNavButtonProps) {
  const baseClasses = getFocusClass();
  const hoverClasses = getHoverClass(isActive);

  return (
    <Button
      variant={variant}
      size={size}
      className={`${className} ${baseClasses} ${hoverClasses}`}
      onClick={onClick}
      disabled={disabled}
      data-nav-key={navKey}
      aria-label={`Navigate to ${label}`}
      aria-current={isActive ? 'page' : undefined}
      title={title || (collapsed ? label : undefined)}
    >
      {children || (
        <>
          {icon && <span className="mr-2 inline-flex items-center">{icon}</span>}
          {!collapsed && label}
        </>
      )}
    </Button>
  );
}

