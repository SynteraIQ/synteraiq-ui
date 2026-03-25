'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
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
  const searchParams = useSearchParams();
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
      // Playbook-based routes for CapEx
      [`/${slug}/playbooks/capex/projects`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/proposals`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/approvals`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/aop`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/budget`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/cross-utilization`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/approval-matrices`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex`]: `/${slug}`,
      [`/${slug}/knowledge/upload`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/ask-v2`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/ask`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/feedback`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/assure`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/recommend`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge`]: `/${slug}`,
      [`/${slug}`]: `/${slug}`,
      [`/${slug}/workspaces`]: `/${slug}`,
      [`/${slug}/governance`]: `/${slug}`,
      [`/${slug}/users`]: `/${slug}`,
      [`/${slug}/roles`]: `/${slug}`,
      [`/${slug}/departments`]: `/${slug}`,
      [`/${slug}/governance/policies`]: `/${slug}`,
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
      
      // Handle dynamic routes like /[slug]/playbooks/capex/proposals/[id]
      if (path.includes('/playbooks/capex/proposals')) {
        return `/${slug}/playbooks/capex/proposals`;
      }
      if (path.includes('/playbooks/capex/approvals')) {
        return `/${slug}/playbooks/capex/approvals`;
      }
      if (path.includes('/playbooks/capex/projects')) {
        return `/${slug}/playbooks/capex/projects`;
      }
      if (path.includes('/playbooks/capex/aop')) {
        return `/${slug}/playbooks/capex/aop`;
      }
      if (path.includes('/playbooks/capex')) {
        return `/${slug}/playbooks/capex`;
      }

      // Handle knowledge routes
      if (path.includes('/knowledge/upload')) {
        return `/${slug}/knowledge/upload`;
      }
      if (
        path.includes('/knowledge/ask-v2') ||
        path.includes('/knowledge/ask/') ||
        path.endsWith('/knowledge/ask')
      ) {
        return `/${slug}/knowledge`;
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
      // Playbook-based routes for CapEx
      [`/${slug}/playbooks/capex/projects`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/proposals`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/approvals`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/aop`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/budget`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/cross-utilization`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex/approval-matrices`]: `/${slug}/playbooks/capex`,
      [`/${slug}/playbooks/capex`]: `/${slug}`,
      [`/${slug}/knowledge/upload`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/ask-v2`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/ask`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/feedback`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/assure`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge/recommend`]: `/${slug}/knowledge`,
      [`/${slug}/knowledge`]: `/${slug}`,
      [`/${slug}`]: `/${slug}`,
      [`/${slug}/workspaces`]: `/${slug}`,
      [`/${slug}/governance`]: `/${slug}`,
      [`/${slug}/users`]: `/${slug}`,
      [`/${slug}/roles`]: `/${slug}`,
      [`/${slug}/departments`]: `/${slug}`,
      [`/${slug}/governance/policies`]: `/${slug}/governance`,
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
      
      // Handle dynamic routes like /docs/ask/[documentId]
      if (path.startsWith('/docs/ask')) {
        return '/docs';
      }
      if (path.startsWith('/knowledge/ask-v2') || path.startsWith('/knowledge/ask/')) {
        return '/knowledge';
      }
      if (path.endsWith('/knowledge/ask')) {
        return '/knowledge';
      }
      
      return null;
    };

    // Special cases for navigation labels
    const labelMap: Record<string, string> = {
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
      'ask-v2': 'Ask',
      'feedback': 'Feedback',
      'assure': 'Assure',
      'recommend': 'Recommend',
      'docs': 'Documents',
      // Account module labels
      'account': 'Account',
      'governance': 'Governance',
      'compliance': 'Governance',
      'workspaces': 'Business Units',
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
    const getLabel = (segment: string): string => {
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
      
      // Skip the slug path for account pages
      if (parentPath && parentPath !== '/dashboard' && parentPath !== `/${slug}`) {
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

      // Special handling for dynamic routes
      let label = getLabel(lastSegment);
      if (currentPath.startsWith('/docs/ask')) {
        label = 'Ask Document';
      } else if (
        currentPath.startsWith('/knowledge/ask-v2') ||
        currentPath.startsWith('/knowledge/ask/')
      ) {
        label = 'Ask Document';
      }

      breadcrumbs.push({
        label,
        path: currentPath
      });
      
      return breadcrumbs;
    };

    // Check if we're inside a workspace
    const isWorkspacePage = pathname?.match(/\/workspaces\/([^/]+)/);
    
    // Start breadcrumbs
    // Always start with the account slug
    const breadcrumbs: NavigationItem[] = [];
    
    // Always include the account slug as the root
    breadcrumbs.push({
      label: slug
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' '),
      path: `/${slug}`
    });

    // If we're not on the slug landing page, build hierarchy
    if (pathname !== `/${slug}`) {
      const hierarchyBreadcrumbs = buildBreadcrumbHierarchy(pathname);
      breadcrumbs.push(...hierarchyBreadcrumbs);
    }

    return breadcrumbs;
  };

  /**
   * Navigate to specific breadcrumb (preserves query params like playbook_id)
   */
  const navigateToBreadcrumb = (path: string) => {
    // Preserve important query parameters (playbook_id, workspace, etc.)
    const preservedParams = new URLSearchParams();
    
    if (searchParams) {
      // Preserve playbook_id
      const playbookId = searchParams.get('playbook_id');
      if (playbookId) {
        preservedParams.set('playbook_id', playbookId);
      }
      
      // Preserve workspace if present
      const workspace = searchParams.get('workspace');
      if (workspace) {
        preservedParams.set('workspace', workspace);
      }
    }
    
    const queryString = preservedParams.toString();
    const fullPath = queryString ? `${path}?${queryString}` : path;
    
    router.push(fullPath);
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
   * Navigate up one level (preserves query params)
   */
  const navigateUp = () => {
    const parentPath = getParentPath();
    if (parentPath) {
      // Preserve query params when navigating up
      const preservedParams = new URLSearchParams();
      
      if (searchParams) {
        const playbookId = searchParams.get('playbook_id');
        if (playbookId) preservedParams.set('playbook_id', playbookId);
        
        const workspace = searchParams.get('workspace');
        if (workspace) preservedParams.set('workspace', workspace);
      }
      
      const queryString = preservedParams.toString();
      const fullPath = queryString ? `${parentPath}?${queryString}` : parentPath;
      
      router.push(fullPath);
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