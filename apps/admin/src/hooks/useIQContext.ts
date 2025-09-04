'use client';

import { useState, useCallback, useEffect } from 'react';
import { useIqPanel } from '@synteraiq/design-system';

/**
 * Generic IQ Context configuration
 */
export interface IQContextConfig<T> {
  defaultSidebarTab?: string;
  onItemSelect?: (item: T) => string; // Returns the sidebar tab to activate
}

/**
 * Generic IQ Context state and handlers
 */
export interface IQContextState<T> {
  // Data
  items: T[];
  selectedItem: T | null;
  isLoading: boolean;
  
  // Handlers
  handleItemClick: (item: T) => void;
  handleDetailsTabClick: () => void;
  setSelectedItem: (item: T | null) => void;
}

/**
 * Reusable hook for IQ module contexts
 * 
 * @param items - The dataset (already paginated from backend)
 * @param isLoading - Loading state from data fetching
 * @param config - Configuration options
 * @returns IQ context state and handlers
 * 
 * @example
 * ```tsx
 * export function ProjectIQProvider({ children }: { children: React.ReactNode }) {
 *   const { data: projectsResponse, isLoading } = useFetchProjects();
 *   const projects = projectsResponse?.items || [];
 *   
 *   const iqState = useIQContext(projects, isLoading, {
 *     defaultSidebarTab: 'details',
 *     onItemSelect: (project) => project.status === 'active' ? 'workflow' : 'details'
 *   });
 *   
 *   return (
 *     <ProjectIQContext.Provider value={iqState}>
 *       {children}
 *     </ProjectIQContext.Provider>
 *   );
 * }
 * ```
 */
export function useIQContext<T extends { id: string | number }>(
  items: T[],
  isLoading: boolean,
  config: IQContextConfig<T> = {}
): IQContextState<T> {
  const {
    defaultSidebarTab = 'details',
    onItemSelect
  } = config;

  const { setActiveSidebarTabById, setIsSidebarOpen } = useIqPanel();
  const [selectedItem, setSelectedItem] = useState<T | null>(null);


  // Handle item click
  const handleItemClick = useCallback((item: T) => {
    setSelectedItem(item);
    
    // Determine which sidebar tab to activate
    const tabToActivate = onItemSelect 
      ? onItemSelect(item) 
      : defaultSidebarTab;
    
    // Always open sidebar and set the appropriate tab when an item is clicked
    setIsSidebarOpen(true);
    setActiveSidebarTabById(tabToActivate);
  }, [setActiveSidebarTabById, setIsSidebarOpen, defaultSidebarTab, onItemSelect]);

  // Handle details tab click (select first item if none selected)
  const handleDetailsTabClick = useCallback(() => {
    if (!selectedItem && items.length > 0) {
      handleItemClick(items[0]);
    }
  }, [selectedItem, items, handleItemClick]);

  // Auto-select first item when items change (optional behavior)
  useEffect(() => {
    // Only auto-select if there's no selected item and items are available
    if (!selectedItem && items.length > 0) {
      // Don't auto-select, let the user or component decide
      // This prevents unwanted sidebar opening
    }
    
    // Update selected item if it exists in the new items list
    if (selectedItem && items.length > 0) {
      const updatedItem = items.find(item => item.id === selectedItem.id);
      if (updatedItem && updatedItem !== selectedItem) {
        setSelectedItem(updatedItem);
      } else if (!updatedItem) {
        // Selected item no longer exists, clear selection
        setSelectedItem(null);
      }
    }
  }, [items, selectedItem]);

  // Return the state object
  return {
    // Data
    items,
    selectedItem,
    isLoading,
    
    // Handlers
    handleItemClick,
    handleDetailsTabClick,
    setSelectedItem
  };
}

