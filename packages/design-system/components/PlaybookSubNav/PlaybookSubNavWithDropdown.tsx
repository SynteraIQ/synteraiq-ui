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
import { cn } from '../../utils';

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

  const handleTabClick = (tab: PlaybookSubNavTab) => {
    if (tab.type === 'dropdown') {
      setOpenDropdownId(openDropdownId === tab.id ? null : tab.id);
    } else if (tab.route !== undefined) {
      const fullPath = `${baseHref}${tab.route}${queryParams ? `?${queryParams.toString()}` : ''}`;
      onNavigate(fullPath);
      setOpenDropdownId(null);
    }
  };

  const handleDropdownItemClick = (item: PlaybookSubNavTabItem) => {
    const fullPath = `${baseHref}${item.route}${queryParams ? `?${queryParams.toString()}` : ''}`;
    onNavigate(fullPath);
    setOpenDropdownId(null);
  };

  const isTabActive = (tab: PlaybookSubNavTab): boolean => {
    if (tab.type === 'dropdown' && tab.items) {
      // Check if any dropdown item is active
      return tab.items.some(item => {
        const fullRoute = `${baseHref}${item.route}`;
        // Use exact match or startsWith with boundary check (next char is / or end of string)
        return currentPath === fullRoute ||
               (currentPath.startsWith(fullRoute) &&
                (currentPath[fullRoute.length] === '/' || currentPath[fullRoute.length] === '?'));
      });
    }
    return currentPath === `${baseHref}${tab.route}`;
  };

  const isDropdownItemActive = (item: PlaybookSubNavTabItem): boolean => {
    const fullRoute = `${baseHref}${item.route}`;
    // Use exact match or startsWith with boundary check (next char is / or end of string)
    return currentPath === fullRoute ||
           (currentPath.startsWith(fullRoute) &&
            (currentPath[fullRoute.length] === '/' || currentPath[fullRoute.length] === '?'));
  };

  return (
    <div className="border-b border-border bg-background sticky top-0 z-10">
      <div className="flex items-center h-10 px-4 gap-1">
        {tabs.map((tab) => {
          const isActive = isTabActive(tab);
          const isDropdown = tab.type === 'dropdown';
          const isOpen = openDropdownId === tab.id;

          return (
            <div key={tab.id} className="relative" ref={isOpen ? dropdownRef : undefined}>
              <button
                onClick={() => handleTabClick(tab)}
                className={cn(
                  'h-8 px-3 rounded-md text-[13px] font-medium',
                  'transition-colors duration-150',
                  'flex items-center gap-1.5',
                  'hover:bg-muted',
                  isActive && 'bg-muted text-foreground',
                  !isActive && 'text-muted-foreground'
                )}
              >
                {tab.label}
                {isDropdown && (
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 transition-transform duration-200',
                      isOpen && 'rotate-180'
                    )}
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
                          itemActive && 'bg-muted text-foreground',
                          !itemActive && 'text-muted-foreground'
                        )}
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

