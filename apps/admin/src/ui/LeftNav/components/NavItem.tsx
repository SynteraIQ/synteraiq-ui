/**
 * Reusable Navigation Item Component
 * Production-grade with proper types, accessibility, and performance
 */

import { Button, getAccountModuleIcon, getModuleInfo } from '@synteraiq/design-system';
import { memo } from 'react';

interface NavItemProps {
  moduleId: string;
  label: string;
  href: string;
  isActive: boolean;
  collapsed: boolean;
  onClick: () => void;
}

/**
 * Single navigation item for account/workspace modules
 * Memoized to prevent unnecessary re-renders
 */
export const NavItem = memo(function NavItem({
  moduleId,
  label,
  href,
  isActive,
  collapsed,
  onClick
}: NavItemProps) {
  const moduleInfo = getModuleInfo(moduleId);

  return (
    <div className="relative">
      {/* Colored indicator bar for non-active items */}
      {!isActive && (
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r" 
          style={{ backgroundColor: `${moduleInfo.hex}20` }}
        />
      )}
      <Button
        variant={isActive ? 'default' : 'ghost'}
        size="sm"
        className={`h-7 px-2 justify-start text-xs w-full ${isActive ? '' : 'hover:bg-primary/5'}`}
        onClick={onClick}
        aria-label={`Navigate to ${label}`}
        aria-current={isActive ? 'page' : undefined}
      >
        <span className="mr-2 inline-flex items-center">
          {getAccountModuleIcon(moduleId, `h-3.5 w-3.5 ${isActive ? '' : moduleInfo.iconColor}`)}
        </span>
        {!collapsed && label}
      </Button>
    </div>
  );
});

