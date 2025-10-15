import { authStorage } from '@/src/features/auth/utils/auth-storage';

function isAccountAdmin(userInfo: any): boolean {
  const perms: string[] = userInfo?.permissions || userInfo?.permission_keys || userInfo?.claims?.permissions || [];
  const roles: string[] = userInfo?.roles || [];
  if (Array.isArray(perms) && (perms.includes('account.update') || perms.includes('workspace.create'))) return true;
  if (Array.isArray(roles) && roles.some(r => String(r).toLowerCase() === 'account-admin')) return true;
  return false;
}

export function getLandingRoute(accountSlug: string): string {
  // Clean up any stale paths from localStorage
  try {
    localStorage.removeItem('last_module_path');
    localStorage.removeItem('last_bu_slug');
    localStorage.removeItem('lastPath');
    localStorage.removeItem('lastWorkspaceSlug');
  } catch {}

  // Always land on account overview - clean, predictable landing
  // The app will use smart navigation and cache to provide good UX
  return `/${accountSlug}/account`;
}


