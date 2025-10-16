import { useMemo } from 'react';

/**
 * Hook to calculate active state for navigation items
 * Extracts active state logic from LeftNav component
 */
export function useActiveNavState(pathname: string | null) {
  /**
   * Check if an exact match is active (for overview pages)
   */
  const isExactMatch = useMemo(
    () => (href: string) => pathname === href,
    [pathname]
  );

  /**
   * Check if a prefix match is active (for nested routes)
   */
  const isPrefixMatch = useMemo(
    () => (href: string) => pathname?.startsWith(href) ?? false,
    [pathname]
  );

  /**
   * Check if we're at account level (not inside a workspace)
   */
  const isAccountLevel = useMemo(
    () => !!(pathname?.includes('/account') && !pathname?.match(/\/account\/workspaces\/([^/]+)/)),
    [pathname]
  );

  /**
   * Check if we're inside a workspace/BU context
   */
  const isInsideWorkspace = useMemo(() => {
    const buMatch = pathname?.match(/\/account\/workspaces\/([^/]+)/);
    return !!buMatch;
  }, [pathname]);

  /**
   * Get current workspace slug from pathname
   */
  const currentWorkspaceSlug = useMemo(() => {
    const buMatch = pathname?.match(/\/account\/workspaces\/([^/]+)/);
    return buMatch && buMatch[1] ? buMatch[1] : '';
  }, [pathname]);

  /**
   * Check if a playbook is active (route contains playbook href)
   */
  const isPlaybookActive = useMemo(
    () => (href: string) => pathname?.includes(href) ?? false,
    [pathname]
  );

  /**
   * Check if a sub-module is active (exact or prefix match)
   */
  const isSubModuleActive = useMemo(
    () => (href: string) => pathname === href || (pathname?.startsWith(href) ?? false),
    [pathname]
  );

  return {
    isExactMatch,
    isPrefixMatch,
    isAccountLevel,
    isInsideWorkspace,
    currentWorkspaceSlug,
    isPlaybookActive,
    isSubModuleActive,
  };
}

