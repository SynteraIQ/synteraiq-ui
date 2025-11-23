// Permission catalog types
export interface Permission {
  id: string;               // e.g., "user.create" (from API)
  key?: string;             // Legacy field for backward compatibility
  name: string;             // e.g., "Create User"
  description: string;
  category?: string;        // e.g., "user"
  dependencies?: string[];  // Optional as API might not always send these
  implies?: string[];       // Optional as API might not always send these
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