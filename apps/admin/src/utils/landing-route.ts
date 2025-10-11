import { authStorage } from '@/src/features/auth/utils/auth-storage';

function isAccountAdmin(userInfo: any): boolean {
  const perms: string[] = userInfo?.permissions || userInfo?.permission_keys || userInfo?.claims?.permissions || [];
  const roles: string[] = userInfo?.roles || [];
  if (Array.isArray(perms) && (perms.includes('account.update') || perms.includes('workspace.create'))) return true;
  if (Array.isArray(roles) && roles.some(r => String(r).toLowerCase() === 'account-admin')) return true;
  return false;
}

export function getLandingRoute(accountSlug: string): string {
  const userInfo = authStorage.getCachedUser?.();

  // Admins land on Account
  if (isAccountAdmin(userInfo)) {
    return `/${accountSlug}/account`;
  }

  // Non-admins: try last visited module, then last BU, else Account
  try {
    const lastModulePath = localStorage.getItem('last_module_path') || '';
    if (lastModulePath) {
      // Example stored value: "/account/workspaces/{bu}/finance/capex"
      return `/${accountSlug}${lastModulePath}`;
    }
  } catch {}

  try {
    const lastBuSlug = localStorage.getItem('last_bu_slug') || '';
    if (lastBuSlug) {
      return `/${accountSlug}/account/workspaces/${lastBuSlug}`;
    }
  } catch {}

  // Fallback
  return `/${accountSlug}/account`;
}


