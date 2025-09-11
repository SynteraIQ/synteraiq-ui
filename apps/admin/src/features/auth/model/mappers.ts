import { AuthMeResponse, User } from "./types";



export function fromAuthMeToUser(authMe: AuthMeResponse): User {
  const { data } = authMe;

  return {
    user_id: data.id,
    email: data.email,
    first_name: data.first_name,
    last_name: data.last_name,
    account_id: data.account?.id,
    account_slug: data.account?.slug,
    account_name: data.account?.name,
    account_status: data.account?.status as 'trial' | 'active' | 'suspended',
    workspace_id: data.current_workspace_id || data.default_workspace_id,
    roles: data.roles || [],
    permissions: data.permissions || [],
  };
}