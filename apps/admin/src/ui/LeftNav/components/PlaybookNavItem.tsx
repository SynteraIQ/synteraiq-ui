/**
 * Playbook Navigation Item with Sub-Modules
 * Production-grade with collapsible sub-modules and proper state management
 */

import { Button, getPlaybookIconElement, getPlaybookColors } from '@synteraiq/design-system';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { memo, useCallback } from 'react';
import type { PlaybookNavItem as PlaybookNavItemType, SubModuleNavItem } from '../types';

interface PlaybookNavItemProps {
  item: PlaybookNavItemType;
  isActive: boolean;
  isExpanded: boolean;
  collapsed: boolean;
  currentPathname: string;
  currentWorkspaceSlug: string;
  accountSlug: string;
  isInsideBU: boolean;
  hasPermission: (permission: string) => boolean;
  onToggleExpand: (playbookSlug: string) => void;
  onClick: () => void;
  onSubModuleClick: (href: string) => void;
}

/**
 * Playbook navigation item with collapsible sub-modules
 * Memoized for performance
 */
export const PlaybookNavItem = memo(function PlaybookNavItem({
  item,
  isActive,
  isExpanded,
  collapsed,
  currentPathname,
  currentWorkspaceSlug,
  accountSlug,
  isInsideBU,
  hasPermission,
  onToggleExpand,
  onClick,
  onSubModuleClick
}: PlaybookNavItemProps) {
  const playbookColors = getPlaybookColors(item.playbookSlug);
  const hasSubModules = (item.subModules?.length || 0) > 0 && isInsideBU;

  const handleToggle = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleExpand(item.playbookSlug);
  }, [item.playbookSlug, onToggleExpand]);

  return (
    <div className="relative">
      {/* Colored indicator for non-active playbooks */}
      {!isActive && (
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r" 
          style={{ backgroundColor: `${playbookColors.hex}20` }}
        />
      )}
      
      {/* Main Playbook Button */}
      <div className="flex items-center">
        {hasSubModules && !collapsed && (
          <button
            onClick={handleToggle}
            className="p-1 hover:bg-primary/5 rounded transition-colors"
            aria-label={isExpanded ? `Collapse ${item.label}` : `Expand ${item.label}`}
          >
            {isExpanded ? (
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
            )}
          </button>
        )}
        <Button
          variant={isActive && !isExpanded ? 'default' : 'ghost'}
          size="sm"
          className={`flex-1 h-7 px-2 justify-start text-xs ${isActive && !isExpanded ? '' : 'hover:bg-primary/5'}`}
          onClick={onClick}
          title={item.fullLabel}
          aria-label={`Navigate to ${item.label}`}
          aria-current={isActive ? 'page' : undefined}
        >
          <span 
            className="mr-2 inline-flex items-center shrink-0" 
            style={isExpanded || !isActive ? { color: playbookColors.hex } : {}}
          >
            {getPlaybookIconElement(item.iconName, 'h-3.5 w-3.5')}
          </span>
          {!collapsed && (
            <span className="truncate">{item.label}</span>
          )}
        </Button>
      </div>
      
      {/* Sub-Modules (when expanded) */}
      {isExpanded && hasSubModules && !collapsed && item.subModules && (
        <div className="ml-6 mt-1 space-y-0.5">
          {item.subModules.map(subModule => {
            const subModuleHref = isInsideBU 
              ? `/${accountSlug}/account/workspaces/${currentWorkspaceSlug}${subModule.route}`
              : `/${accountSlug}${subModule.route}`;
            const isSubModuleActive = currentPathname === subModuleHref || currentPathname?.startsWith(subModuleHref);
            const hasSubModulePerm = subModule.required_permission 
              ? hasPermission(subModule.required_permission)
              : true;
            
            return (
              <Button
                key={subModule.id}
                variant={isSubModuleActive ? 'default' : 'ghost'}
                size="sm"
                className={`h-6 px-2 justify-start text-[11px] w-full ${
                  !hasSubModulePerm ? 'opacity-50 cursor-not-allowed' : ''
                } ${isSubModuleActive ? '' : 'hover:bg-primary/5'}`}
                onClick={() => hasSubModulePerm && onSubModuleClick(subModuleHref)}
                disabled={!hasSubModulePerm}
                title={subModule.description}
                aria-label={`Navigate to ${subModule.label}`}
                aria-current={isSubModuleActive ? 'page' : undefined}
              >
                <span className="truncate">{subModule.label}</span>
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
});

