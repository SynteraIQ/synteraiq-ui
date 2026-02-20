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

"use client";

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
  requiredPermissions?: string[]; // Optional: Filter tabs based on user permissions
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
    <div className="border-b border-border/20 bg-background/50 backdrop-blur-sm w-full">
      <div className="flex items-center h-7 pl-4 pr-6 py-0 gap-1.5 w-full">
        {tabs.map((tab) => {
          const isActive = isTabActive(tab);
          const isDropdown = tab.type === 'dropdown';
          const isOpen = openDropdownId === tab.id;

          return (
            <div key={tab.id} className="relative" ref={isOpen ? dropdownRef : undefined}>
              <button
                onClick={() => handleTabClick(tab)}
                className={cn(
                  'h-6 px-3 rounded-md text-sm font-medium',
                  'transition-all duration-200',
                  'flex items-center gap-1.5',
                  !isActive && 'text-muted-foreground hover:text-foreground hover:bg-muted/20',
                  isActive && 'bg-transparent'
                )}
                style={isActive ? {
                  color: playbook.color,
                  borderBottom: `2px solid ${playbook.color}`
                } : undefined}
              >
                {tab.label}
                {isDropdown && (
                  <ChevronDown
                    className={cn(
                      'h-3 w-3 transition-transform duration-200',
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
                    'absolute top-full left-0 mt-2',
                    'min-w-[220px]',
                    'bg-background/98 backdrop-blur-md border border-border/20 rounded-lg shadow-xl',
                    'py-1.5',
                    'animate-in fade-in-0 slide-in-from-top-2',
                    'z-50'
                  )}
                >
                  {tab.items.map((item) => {
                    const itemActive = isDropdownItemActive(item);

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleDropdownItemClick(item)}
                        className={cn(
                          'w-full text-left px-3 py-2 mx-1 rounded-md',
                          'text-sm font-medium',
                          'transition-all duration-200',
                          !itemActive && 'text-muted-foreground hover:text-foreground hover:bg-muted/40',
                          itemActive && 'shadow-sm'
                        )}
                        style={itemActive ? {
                          color: playbook.color,
                          backgroundColor: `${playbook.color}08`
                        } : undefined}
                      >
                        <div className="flex flex-col">
                          <span>{item.label}</span>
                          {item.description && (
                            <span className="text-xs text-muted-foreground/70 font-normal mt-0.5">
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

