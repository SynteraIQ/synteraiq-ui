/**
 * PlaybookSubNavWithDropdown Component
 * 
 * Enhanced Linear-style submenu supporting two-level navigation:
 * - Top-level tabs (direct links)
 * - Dropdown tabs (grouped items)
 * 
 * Usage:
 * ```tsx
 * <PlaybookSubNavWithDropdown
 *   playbook={{ name: 'CapExIQ', slug: 'capex', color: '#8b5cf6' }}
 *   tabs={[
 *     { id: 'insights', label: 'AI Insights', route: '' },
 *     { id: 'projects', label: 'Projects', route: '/projects' },
 *     { 
 *       id: 'config', 
 *       label: 'Configuration', 
 *       type: 'dropdown',
 *       items: [
 *         { id: 'chains', label: 'Approval Chains', route: '/approval-chains' },
 *         { id: 'thresholds', label: 'Approval Thresholds', route: '/approval-thresholds' }
 *       ]
 *     }
 *   ]}
 * />
 * ```
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../../utils';

// Types
export interface PlaybookSubNavTabItem {
  id: string;
  label: string;
  route: string;
  description?: string;
  icon?: string;
}

export interface PlaybookSubNavTab {
  id: string;
  label: string;
  route?: string;
  type?: 'link' | 'dropdown';
  items?: PlaybookSubNavTabItem[];
}

export interface PlaybookSubNavWithDropdownProps {
  playbook: {
    name: string;
    slug: string;
    color: string;
  };
  tabs: PlaybookSubNavTab[];
  baseHref: string;
  currentPath: string;
  queryParams?: URLSearchParams;
  onNavigate: (path: string) => void;
}

export const PlaybookSubNavWithDropdown: React.FC<PlaybookSubNavWithDropdownProps> = ({
  playbook,
  tabs,
  baseHref,
  currentPath,
  queryParams,
  onNavigate,
}) => {
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    };

    if (openDropdownId) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [openDropdownId]);

  // Helper to preserve only playbook-related query parameters
  const getPlaybookParams = () => {
    if (!queryParams) return '';
    
    const playbookId = queryParams.get('playbook_id');
    const playbookVersion = queryParams.get('playbook_version');
    
    if (!playbookId) return '';
    
    const params = new URLSearchParams();
    params.set('playbook_id', playbookId);
    if (playbookVersion) {
      params.set('playbook_version', playbookVersion);
    }
    return `?${params.toString()}`;
  };

  const handleTabClick = (tab: PlaybookSubNavTab) => {
    if (tab.type === 'dropdown') {
      setOpenDropdownId(openDropdownId === tab.id ? null : tab.id);
    } else if (tab.route !== undefined) {
      const fullPath = `${baseHref}${tab.route}${getPlaybookParams()}`;
      onNavigate(fullPath);
      setOpenDropdownId(null);
    }
  };

  const handleDropdownItemClick = (item: PlaybookSubNavTabItem) => {
    const fullPath = `${baseHref}${item.route}${getPlaybookParams()}`;
    onNavigate(fullPath);
    setOpenDropdownId(null);
  };

  const isTabActive = (tab: PlaybookSubNavTab): boolean => {
    if (tab.type === 'dropdown' && tab.items) {
      // Check if any dropdown item is active
      return tab.items.some(item => {
        const fullRoute = `${baseHref}${item.route}`;
        // Use exact match or check if path starts with route followed by / or ?
        return currentPath === fullRoute || currentPath.startsWith(`${fullRoute}/`) || currentPath.startsWith(`${fullRoute}?`);
      });
    }
    return currentPath === `${baseHref}${tab.route}`;
  };

  const isDropdownItemActive = (item: PlaybookSubNavTabItem): boolean => {
    const fullRoute = `${baseHref}${item.route}`;
    // Use exact match or check if path starts with route followed by / or ?
    return currentPath === fullRoute || currentPath.startsWith(`${fullRoute}/`) || currentPath.startsWith(`${fullRoute}?`);
  };

  return (
    <div className="border-b border-border/30 bg-background w-full -mt-1">
      <div className="flex items-center h-6 pl-0 pr-6 py-0 gap-0.5 w-full">
        {tabs.map((tab) => {
          const isActive = isTabActive(tab);
          const isDropdown = tab.type === 'dropdown';
          const isOpen = openDropdownId === tab.id;

          return (
            <div key={tab.id} className="relative" ref={isOpen ? dropdownRef : undefined}>
              <button
                onClick={() => handleTabClick(tab)}
                className={cn(
                  'h-5 px-2 rounded-sm text-[13px] font-medium',
                  'transition-colors duration-150',
                  'flex items-center gap-1',
                  'hover:bg-muted/50',
                  isActive && 'bg-muted/70',
                  !isActive && 'text-muted-foreground'
                )}
                style={isActive ? {
                  color: playbook.color,
                  backgroundColor: `${playbook.color}15`
                } : undefined}
              >
                {tab.label}
                {isDropdown && (
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 transition-transform duration-200',
                      isOpen && 'rotate-180'
                    )}
                    style={isActive ? { color: playbook.color } : undefined}
                  />
                )}
              </button>

              {/* Dropdown Menu */}
              {isDropdown && isOpen && tab.items && (
                <div
                  className={cn(
                    'absolute top-full left-0 mt-1',
                    'min-w-[200px]',
                    'bg-background border border-border rounded-md shadow-lg',
                    'py-1',
                    'animate-in fade-in-0 zoom-in-95',
                    'z-50'
                  )}
                  style={{ marginTop: '4px' }}
                >
                  {tab.items.map((item) => {
                    const itemActive = isDropdownItemActive(item);
                    
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleDropdownItemClick(item)}
                        className={cn(
                          'w-full text-left px-3 py-2',
                          'text-[13px] font-medium',
                          'transition-colors duration-150',
                          'hover:bg-muted',
                          itemActive && 'bg-muted',
                          !itemActive && 'text-muted-foreground'
                        )}
                        style={itemActive ? {
                          color: playbook.color,
                          backgroundColor: `${playbook.color}10`
                        } : undefined}
                      >
                        <div className="flex flex-col">
                          <span>{item.label}</span>
                          {item.description && (
                            <span className="text-[11px] text-muted-foreground font-normal mt-0.5">
                              {item.description}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Add displayName so IQPanelView can detect and handle special positioning
PlaybookSubNavWithDropdown.displayName = 'PlaybookSubNav';

