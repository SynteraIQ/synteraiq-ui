import { AuthMeResponse, User } from "./types";

// Login response no longer contains user data - it's just tokens
// User data comes from /auth/me endpoint
export function fromAuthMeToUser(authMe: AuthMeResponse): User {
    const { data } = authMe;
  
    return {
      user_id: data.id,
      email: data.email,
      first_name: data.first_name,
      last_name: data.last_name,
      account_id: data.account_id,
      account_slug: data.account_slug,
      account_name: data.accounts?.[0]?.name, // Get from first account if available
      account_status: data.account_status,
      workspace_id: data.workspace_id,
      roles: data.roles || [],
      permissions: data.permissions || [],
    };
  }