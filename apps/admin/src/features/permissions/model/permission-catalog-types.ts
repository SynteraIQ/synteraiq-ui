// Permission catalog types
export interface Permission {
  key: string;              // e.g., "user.create"
  name: string;             // e.g., "Create User"
  description: string;
  category: string;         // e.g., "user"
  dependencies: string[];
  implies: string[];
}

export interface PermissionGroup {
  group: string;
  group_key: string;
  description: string;
  icon: string;
  order: number;
  permissions: Permission[];
}

export interface PermissionCatalogData {
  permissions: {
    [category: string]: PermissionGroup;
  };
  summary: {
    total_permissions: number;
    total_categories: number;
    categories: string[];
  };
}

export interface PermissionCatalogResponse {
  success: boolean;
  data: PermissionCatalogData;
  message?: string;
  timestamp?: string;
}