import { Account } from "./account";
import { User } from "./user";
import { Workspace } from "./workspace";

export interface QuickLoginParams {
  email: string;
}

export interface QuickLoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  user: User
  account: Account;
  workspace?: Workspace;
}