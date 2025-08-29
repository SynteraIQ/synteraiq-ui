'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

interface NavigationItem {
  label: string;
  path: string;
  icon?: React.ReactNode;
}

/**
 * Smart navigation hook that provides intelligent back navigation
 * and breadcrumb support
 */
export function useSmartNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const [navigationHistory, setNavigationHistory] = useState<string[]>([]);
  const [canGoBack, setCanGoBack] = useState(false);

  // Track navigation history
  useEffect(() => {
    if (pathname) {
      setNavigationHistory(prev => {
        const newHistory = [...prev];
        // Avoid duplicates of the current path
        if (newHistory[newHistory.length - 1] !== pathname) {
          newHistory.push(pathname);
          // Keep only last 10 items
          if (newHistory.length > 10) {
            newHistory.shift();
          }
        }
        return newHistory;
      });
    }
  }, [pathname]);

  // Check if we can go back
  useEffect(() => {
    // Check if browser has history
    setCanGoBack(window.history.length > 1 || navigationHistory.length > 1);
  }, [navigationHistory]);

  /**
   * Smart back navigation that determines the best destination
   */
  const smartGoBack = () => {
    // Define the navigation hierarchy
    const navigationHierarchy: Record<string, string> = {
      '/finance/capex/projects': '/finance/capex',
      '/finance/capex/proposals': '/finance/capex',
      '/finance/capex/approvals': '/finance/capex',
      '/finance/capex/aop': '/finance/capex',
      '/finance/capex': '/synteraiq',
      '/synteraiq': '/dashboard',
      // Add more mappings as needed
    };

    // Check if current path has a defined parent
    const parentPath = navigationHierarchy[pathname || ''];
    
    if (parentPath) {
      router.push(parentPath);
    } else if (navigationHistory.length > 1) {
      // Go to previous item in history
      const previousPath = navigationHistory[navigationHistory.length - 2];
      router.push(previousPath);
    } else {
      // Default fallback
      router.push('/synteraiq');
    }
  };

  /**
   * Generate breadcrumbs based on current path
   */
  const getBreadcrumbs = (): NavigationItem[] => {
    if (!pathname) return [];

    const pathSegments = pathname.split('/').filter(Boolean);
    const breadcrumbs: NavigationItem[] = [
      { label: 'Syntera IQ', path: '/' }
    ];

    // Build breadcrumb items
    let currentPath = '';
    pathSegments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      
      // Format label
      let label = segment
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

      // Special cases for IQ-suffixed navigation
      // Pattern: XIQ for keys, X IQ for display
      const labelMap: Record<string, string> = {
        'synteraiq': 'Intelligence Hub',
        'iq': 'Intelligence Hub', // Keep for backward compatibility
        'capex': 'CapEx IQ',
        'aop': 'AOP IQ',
        'finance': 'Finance IQ',
        'projects': 'Project IQ',
        'proposals': 'Proposal IQ',
        'approvals': 'Approval IQ',
        'rbac': 'RBAC IQ',
        'dashboard': 'Syntera IQ',
        'analytics': 'Insights IQ',
        'chat': 'Chat IQ'
      };

      label = labelMap[segment.toLowerCase()] || label;

      breadcrumbs.push({
        label,
        path: currentPath
      });
    });

    return breadcrumbs;
  };

  /**
   * Navigate to specific breadcrumb
   */
  const navigateToBreadcrumb = (path: string) => {
    router.push(path);
  };

  /**
   * Get the parent path (one level up)
   */
  const getParentPath = (): string | null => {
    if (!pathname) return null;
    
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length <= 1) return '/';
    
    segments.pop();
    return '/' + segments.join('/');
  };

  /**
   * Navigate up one level
   */
  const navigateUp = () => {
    const parentPath = getParentPath();
    if (parentPath) {
      router.push(parentPath);
    }
  };

  return {
    // Navigation actions
    smartGoBack,
    navigateUp,
    navigateToBreadcrumb,
    
    // Navigation state
    canGoBack,
    currentPath: pathname,
    breadcrumbs: getBreadcrumbs(),
    navigationHistory,
    
    // Utility functions
    getParentPath,
    
    // Direct router access
    router
  };
}