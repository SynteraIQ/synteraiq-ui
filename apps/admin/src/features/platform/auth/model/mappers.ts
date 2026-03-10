import { AuthMeResponse, LoginResponse, User } from "./types";



export function fromAuthMeToUser(authMe: AuthMeResponse): User {
  const { data } = authMe;
  const d = data as typeof data & { account_id?: string; account_slug?: string; account_name?: string; account_status?: string; accessible_department_ids?: string[] };

  return {
    user_id: data.id,
    email: data.email,
    first_name: data.first_name,
    last_name: data.last_name,
    account_id: data.account?.id ?? d.account_id,
    account_slug: data.account?.slug ?? d.account_slug,
    account_name: data.account?.name ?? d.account_name,
    account_status: (data.account?.status ?? d.account_status) as 'trial' | 'active' | 'suspended',
    workspace_id: data.current_workspace_id || data.default_workspace_id,
    roles: data.roles || [],
    permissions: data.permissions || [],
    accessible_department_ids: Array.isArray(d.accessible_department_ids) ? d.accessible_department_ids : [],
  };
}

export function fromLoginResponseToUser(response: LoginResponse): User {
  console.log("=== LOGIN RESPONSE FROM BACKEND ===");
  console.log("Full response:", JSON.stringify(response, null, 2));
  console.log("User permissions received:", response.user.permissions);
  console.log("User roles received:", response.user.roles);
  console.log("Account info:", {
    id: response.account.id,
    slug: response.account.slug,
    name: response.account.name,
    status: response.account.status
  });

  // Check if user has write permissions
  const hasWritePerms = response.user.permissions?.some(p =>
    p.includes('.create') ||
    p.includes('.update') ||
    p.includes('.delete') ||
    p.includes('.approve')
  );
  console.log("Has write permissions:", hasWritePerms);
  console.log("=================================");

  return {
    user_id: response.user.id,
    email: response.user.email,
    first_name: response.user.first_name,
    last_name: response.user.last_name,
    account_id: response.account.id,
    account_slug: response.account.slug,
    account_name: response.account.name,
    account_status: response.account.status as 'trial' | 'active' | 'suspended',
    workspace_id: response.workspace?.id,
    roles: response.user.roles,
    permissions: response.user.permissions,
  };
}