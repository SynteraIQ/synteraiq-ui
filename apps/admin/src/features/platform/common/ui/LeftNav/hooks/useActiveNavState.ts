import { useMemo } from 'react';

/**
 * Active nav state for handover (account-level only — no /workspaces/... routes).
 */
export function useActiveNavState(pathname: string | null) {
  const isExactMatch = useMemo(
    () => (href: string) => pathname === href,
    [pathname]
  );

  const isPrefixMatch = useMemo(
    () => (href: string) => pathname?.startsWith(href) ?? false,
    [pathname]
  );

  const isAccountLevel = true;
  const isInsideWorkspace = false;
  const currentWorkspaceSlug = '';

  const isPlaybookActive = useMemo(
    () => (href: string) => pathname?.includes(href) ?? false,
    [pathname]
  );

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
