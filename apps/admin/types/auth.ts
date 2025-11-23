import { User } from "@/src/features/platform/auth/model/types";
import { Account } from "./account";
import { Workspace } from "./workspace";

export interface QuickLoginParams {
  email: string;
}

export interface QuickLoginResponse {
  access_token: string;
  token_type: string;
  user_id: string;
  email: string;
  account_id: string;
  account_slug: string;
  expires_in?: number;
  refresh_token?: string;
  workspace_id?: string;
  workspace_slug?: string;
  // Optional nested objects for compatibility
  user?: User;
  account?: Account;
  workspace?: Workspace;
}