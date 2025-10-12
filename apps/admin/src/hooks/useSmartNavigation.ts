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
    // Extract the slug from the current pathname
    const pathSegments = pathname?.split('/').filter(Boolean) || [];
    const slug = pathSegments[0]; // First segment is the slug
    
    // Define the navigation hierarchy with dynamic slug support
    const getNavigationHierarchy = (slug: string): Record<string, string> => ({
      [`/${slug}/finance/capex/projects`]: `/${slug}/finance/capex`,
      [`/${slug}/finance/capex/proposals`]: `/${slug}/finance/capex`,
      [`/${slug}/finance/capex/approvals`]: `/${slug}/finance/capex`,
      [`/${slug}/finance/capex/aop`]: `/${slug}/finance/capex`,
      [`/${slug}/finance/capex`]: `/${slug}`,
      [`/${slug}/finance`]: `/${slug}`,
      [`/${slug}/knowledge/upload`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/ask`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/feedback`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/assure`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/recommend`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge`]: `/${slug}`,
      [`/${slug}/account`]: `/${slug}`,
      [`/${slug}/account/workspaces`]: `/${slug}/account`,
      [`/${slug}/account/governance`]: `/${slug}/account`,
      [`/${slug}/account/users`]: `/${slug}/account`,
      [`/${slug}/account/roles`]: `/${slug}/account`,
      [`/${slug}/account/departments`]: `/${slug}/account`,
      [`/${slug}/account/governance/policies`]: `/${slug}/account`,
      [`/${slug}`]: `/${slug}`, // Stay on landing page
      '/docs': `/${slug}`,
      '/knowledge': `/${slug}`,
      // Add more mappings as needed
    });

    // Helper function to find parent path including dynamic routes
    const findParentPath = (path: string): string | null => {
      const hierarchy = getNavigationHierarchy(slug);
      
      // Check exact match first
      if (hierarchy[path]) {
        return hierarchy[path];
      }
      
      // Handle dynamic routes like /[slug]/finance/capex/proposals/[id]
      if (path.includes('/finance/capex/proposals')) {
        return `/${slug}/finance/capex/proposals`;
      }
      if (path.includes('/finance/capex/approvals')) {
        return `/${slug}/finance/capex/approvals`;
      }
      if (path.includes('/finance/capex/projects')) {
        return `/${slug}/finance/capex/projects`;
      }
      if (path.includes('/finance/capex/aop')) {
        return `/${slug}/finance/capex/aop`;
      }

      // Handle knowledge routes
      if (path.includes('/knowledge/upload')) {
        return `/${slug}/knowledge/upload`;
      }
      if (path.includes('/knowledge/ask')) {
        return `/${slug}/knowledge/ask`;
      }
      if (path.includes('/knowledge')) {
        return `/${slug}/knowledge`;
      }

      // Handle docs routes
      if (path.startsWith('/docs/ask')) {
        return '/docs';
      }
      
      return null;
    };

    // Try browser back first, then fallback to hierarchy
    if (window.history.length > 1) {
      // Use browser's back functionality
      router.back();
    } else {
      // Fallback to hierarchy if no browser history
      const parentPath = findParentPath(pathname || '');
      
      if (parentPath) {
        router.push(parentPath);
      } else {
        // Default fallback to slug landing page
        router.push(`/${slug}`);
      }
    }
  };

  /**
   * Generate breadcrumbs based on current path
   */
  const getBreadcrumbs = (): NavigationItem[] => {
    if (!pathname) return [];

    // Extract the slug from the current pathname
    const pathSegments = pathname?.split('/').filter(Boolean) || [];
    const slug = pathSegments[0]; // First segment is the slug

    // Define the navigation hierarchy for breadcrumbs with dynamic slug
    const getNavigationHierarchy = (slug: string): Record<string, string> => ({
      [`/${slug}/finance/capex/projects`]: `/${slug}/finance/capex`,
      [`/${slug}/finance/capex/proposals`]: `/${slug}/finance/capex`,
      [`/${slug}/finance/capex/approvals`]: `/${slug}/finance/capex`,
      [`/${slug}/finance/capex/aop`]: `/${slug}/finance/capex`,
      [`/${slug}/finance/capex`]: `/${slug}`,
      [`/${slug}/finance`]: `/${slug}`,
      [`/${slug}/knowledge/upload`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/ask`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/feedback`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/assure`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/recommend`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge`]: `/${slug}`,
      [`/${slug}/account`]: `/${slug}`,
      [`/${slug}/account/workspaces`]: `/${slug}/account`,
      [`/${slug}/account/governance`]: `/${slug}/account`,
      [`/${slug}/account/users`]: `/${slug}/account`,
      [`/${slug}/account/roles`]: `/${slug}/account`,
      [`/${slug}/account/departments`]: `/${slug}/account`,
      [`/${slug}/account/governance/policies`]: `/${slug}/account/governance`,
      '/docs': `/${slug}`,
      '/knowledge': `/${slug}`,
    });

    // Handle dynamic routes by finding parent paths
    const findParentPath = (path: string): string | null => {
      const hierarchy = getNavigationHierarchy(slug);
      
      // Check exact match first
      if (hierarchy[path]) {
        return hierarchy[path];
      }
      
      // Handle workspace-specific routes: /{slug}/account/workspaces/{workspaceSlug}/*
      const workspaceMatch = path.match(new RegExp(`^/${slug}/account/workspaces/([^/]+)(/.*)?$`));
      if (workspaceMatch) {
        const workspaceSlug = workspaceMatch[1];
        const subPath = workspaceMatch[2];
        
        if (subPath) {
          // We're inside a workspace (e.g., /beezops/account/workspaces/ghial/finance/capex)
          // Parent is the workspace landing page
          return `/${slug}/account/workspaces/${workspaceSlug}`;
        } else {
          // We're on the workspace landing page (e.g., /beezops/account/workspaces/ghial)
          // Parent is the Business Units list
          return `/${slug}/account/workspaces`;
        }
      }
      
      // Handle dynamic routes like /docs/ask/[documentId]
      if (path.startsWith('/docs/ask')) {
        return '/docs';
      }
      if (path.startsWith('/knowledge/ask')) {
        return '/knowledge';
      }
      
      return null;
    };

    // Special cases for navigation labels
    const labelMap: Record<string, string> = {
      'synteraiq': 'Intelligence Hub',
      'iq': 'Intelligence Hub', // Keep for backward compatibility
      'capex': 'CapEx',
      'aop': 'AOP Upload',
      'finance': 'Finance',
      'projects': 'Projects',
      'proposals': 'Proposals',
      'approvals': 'Approvals',
      'rbac': 'RBAC',
      'dashboard': 'Dashboard',
      'analytics': 'Insights',
      'chat': 'Chat',
      'knowledge': 'Knowledge',
      'upload': 'Upload',
      'ask': 'Ask',
      'feedback': 'Feedback',
      'assure': 'Assure',
      'recommend': 'Recommend',
      'docs': 'Documents',
      // Account module labels without IQ suffix
      'account': 'Account',
      'governance': 'Governance',
      'compliance': 'Governance', // For backward compatibility
      'workspaces': 'Business Units', // Dynamic terminology handled elsewhere
      'team': 'Team',
      'billing': 'Billing',
      'users': 'Users',
      'departments': 'Departments',
      'roles': 'Roles',
      'policies': 'Policies',
      'audit': 'Audit',
      'settings': 'Settings',
      'integrations': 'Integrations'
    };

    // Function to get label for a path segment
    const getLabel = (segment: string, fullPath?: string): string => {
      // Check if this is a workspace slug in the breadcrumb path
      // Pattern: /{accountSlug}/account/workspaces/{workspaceSlug}
      if (fullPath) {
        const workspacePattern = new RegExp(`^/${slug}/account/workspaces/([^/]+)$`);
        const match = fullPath.match(workspacePattern);
        if (match && segment === match[1]) {
          // This is a workspace slug - capitalize it nicely
          // Later we can enhance this to fetch actual workspace name from API
          return segment
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
        }
      }
      
      return labelMap[segment.toLowerCase()] || segment
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    };

    // Build breadcrumb hierarchy recursively
    const buildBreadcrumbHierarchy = (currentPath: string): NavigationItem[] => {
      const breadcrumbs: NavigationItem[] = [];
      
      // Find parent path using the helper function
      const parentPath = findParentPath(currentPath);
      
      if (parentPath && parentPath !== '/dashboard') {
        // Recursively build parent breadcrumbs
        breadcrumbs.push(...buildBreadcrumbHierarchy(parentPath));
      }
      
      // Add current path to breadcrumbs
      const segments = currentPath.split('/').filter(Boolean);
      const lastSegment = segments[segments.length - 1];

      // Skip if this is just the slug path (avoid duplication)
      if (currentPath === `/${slug}`) {
        return breadcrumbs;
      }

      // Check if this is a workspace landing page or sub-page
      const workspaceMatch = currentPath.match(new RegExp(`^/${slug}/account/workspaces/([^/]+)(/.*)?$`));
      
      // Special handling for dynamic routes
      let label = getLabel(lastSegment, currentPath);
      
      if (workspaceMatch && !workspaceMatch[2]) {
        // This is a workspace landing page - use the workspace slug as label
        label = getLabel(workspaceMatch[1], currentPath);
      } else if (currentPath.startsWith('/docs/ask')) {
        label = 'Ask Document';
      } else if (currentPath.startsWith('/knowledge/ask')) {
        label = 'Ask Document';
      }

      breadcrumbs.push({
        label,
        path: currentPath
      });
      
      return breadcrumbs;
    };

    // Start with root (slug landing page)
    const breadcrumbs: NavigationItem[] = [
      {
        label: slug
          .split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' '),
        path: `/${slug}`
      }
    ];

    // If we're not on the slug landing page, build hierarchy
    if (pathname !== `/${slug}`) {
      const hierarchyBreadcrumbs = buildBreadcrumbHierarchy(pathname);
      breadcrumbs.push(...hierarchyBreadcrumbs);
    }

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