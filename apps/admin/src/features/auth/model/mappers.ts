import { AuthMeResponse, LoginResponse, User } from "./types";

export function fromLoginToUser(login: LoginResponse): User {
    return {
      user_id: login.user_id,
      email: login.email,
      first_name: login.first_name,
      last_name: login.last_name,
      account_id: login.account_id,
      workspace_id: login.workspace_id,
      roles: [],
      permissions: [],
    };
}
export function fromAuthMeToUser(authMe: AuthMeResponse): User {
    const { data } = authMe;
  
    return {
      user_id: data.id,
      email: data.email,
      first_name: data.first_name,
      last_name: data.last_name,
      account_id: data.account_id,
      workspace_id: data.workspace_id,
      roles: data.roles,
      permissions: data.permissions,
    };
  }