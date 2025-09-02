'use client';

import { useState, useCallback, useEffect } from 'react';
import { useIqPanel } from '@synteraiq/design-system';
import { usePagination, UsePaginationOptions } from './usePagination';

/**
 * Generic IQ Context configuration
 */
export interface IQContextConfig<T> {
  defaultSidebarTab?: string;
  paginationOptions?: UsePaginationOptions;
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
  
  // Pagination (if enabled)
  paginatedItems?: T[];
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  totalCount?: number;
  
  // Handlers
  handleItemClick: (item: T) => void;
  handleDetailsTabClick: () => void;
  handlePageChange?: (page: number) => void;
  handlePageSizeChange?: (pageSize: number) => void;
  setSelectedItem: (item: T | null) => void;
}

/**
 * Reusable hook for IQ module contexts with optional pagination
 * 
 * @param items - The full dataset
 * @param isLoading - Loading state from data fetching
 * @param config - Configuration options
 * @returns IQ context state and handlers
 * 
 * @example
 * ```tsx
 * export function ProjectIQProvider({ children }: { children: React.ReactNode }) {
 *   const { data: projectsResponse, isLoading } = useFetchProjects();
 *   const projects = projectsResponse || [];
 *   
 *   const iqState = useIQContext(projects, isLoading, {
 *     defaultSidebarTab: 'details',
 *     paginationOptions: { initialPageSize: 5 },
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
    paginationOptions,
    onItemSelect
  } = config;

  const { setActiveSidebarTabById, setIsSidebarOpen } = useIqPanel();
  const [selectedItem, setSelectedItem] = useState<T | null>(null);

  // Optional pagination
  const pagination = paginationOptions 
    ? usePagination(items, paginationOptions)
    : null;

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
    const itemsToCheck = pagination ? pagination.paginatedData : items;
    
    if (!selectedItem && itemsToCheck.length > 0) {
      handleItemClick(itemsToCheck[0]);
    }
  }, [selectedItem, items, pagination, handleItemClick]);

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

  // Build the return object
  const state: IQContextState<T> = {
    // Data
    items,
    selectedItem,
    isLoading,
    
    // Handlers
    handleItemClick,
    handleDetailsTabClick,
    setSelectedItem
  };

  // Add pagination if configured
  if (pagination) {
    state.paginatedItems = pagination.paginatedData;
    state.currentPage = pagination.currentPage;
    state.totalPages = pagination.totalPages;
    state.pageSize = pagination.pageSize;
    state.totalCount = pagination.totalCount;
    state.handlePageChange = pagination.handlePageChange;
    state.handlePageSizeChange = pagination.handlePageSizeChange;
  }

  return state;
}

/**
 * Hook for creating filterable IQ contexts
 */
export function useFilterableIQContext<T extends { id: string | number }>(
  items: T[],
  isLoading: boolean,
  config: IQContextConfig<T> = {}
): IQContextState<T> & { 
  filteredItems: T[];
  setFilteredItems: (items: T[]) => void;
} {
  const [filteredItems, setFilteredItems] = useState<T[]>(items);
  
  // Update filtered items when source items change
  useEffect(() => {
    setFilteredItems(items);
  }, [items]);

  // Use filtered items for the IQ context
  const iqState = useIQContext(filteredItems, isLoading, config);

  return {
    ...iqState,
    filteredItems,
    setFilteredItems
  };
}