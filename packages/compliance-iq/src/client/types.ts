// Workspace types
export interface Workspace {
    id: string;
    name: string;
    slug: string;
    description: string;
    account_id: string;
    is_default: boolean;
    is_active: boolean;
    settings: Record<string, any>;
    member_count: number;
    created_at: string;
    updated_at: string;
    created_by: string | null;
    // Additional display fields
    type?: string;
    type_display?: string;
    status?: string;
    status_display?: string;
    member_count_display?: string;
    active_projects?: number;
    active_projects_display?: string;
    enabled_modules?: Record<string, boolean>;
    enabled_modules_display?: string[];
    module_count?: number;
    module_summary?: string;
}

// Create workspace request
export interface CreateWorkspaceRequest {
    name: string;
    slug: string;
    description?: string;
    is_default: boolean;
    settings?: Record<string, any>;
    type?: string;
}

// Update workspace request
export interface UpdateWorkspaceRequest {
    name?: string;
    slug?: string;
    description?: string;
    is_default?: boolean;
    is_active?: boolean;
    settings?: Record<string, any>;
    type?: string;
}

// Pagination metadata
export interface PaginationMeta {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
}

// Workspace query params
export interface WorkspaceQueryParams {
    search?: string;
    page?: number;
    page_size?: number;
}

// Workspace-specific response
export type GetWorkspacesResponse = ApiResponse<Workspace[]>;
export type CreateWorkspaceResponse = ApiResponse<Workspace>;
export type UpdateWorkspaceResponse = ApiResponse<Workspace>;


// User invitation types
export interface InviteUserRequest {
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    workspace_ids: string[];
    department_id: string;
}

export interface InviteUserResponseData {
    invitation_id: string;
    email: string;
    status: string;
    expires_at: string;
}

// API Response wrapper
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message: string;
    timestamp: string;
    meta?: {
        pagination?: PaginationMeta;
    };
}

export type InviteUserResponse = ApiResponse<InviteUserResponseData>;

// Department types
export interface Department {
    updated_at?: string;
    parent_name?: string;
    id: string;
    name: string;
    code: string;
    description: string;
    parent_id: string | null;
    workspace_id?: string | null;
    workspace_name?: string;
    manager_id: string;
    manager_name: string;
    employee_count: number;
    level: number;
    full_path: string;
    is_active: boolean;
    cost_center: string;
    annual_budget: string;
    currency: string;
    member_count?: number;  // Added for notification badge
}

export interface DepartmentQueryParams {
    page?: number;
    page_size?: number;
    search?: string;
    parent_id?: string | null;
    include_inactive?: boolean;
}

export interface DepartmentListData {
    items: Department[];
    total: number;
    page: number;
    page_size: number;
}

export type GetDepartmentsResponse = ApiResponse<DepartmentListData>;

export interface CreateDepartmentRequest {
    name: string;
    code: string;
    description: string;
    parent_id?: string | null;
    workspace_id?: string | null;
    manager_id?: string | null;
}

export type CreateDepartmentResponse = ApiResponse<Department>;

export interface UpdateDepartmentRequest {
    name: string;
    code: string;
    description: string;
    parent_id?: string | null;
    workspace_id?: string | null;
    manager_id?: string | null;
}

export type UpdateDepartmentResponse = ApiResponse<Department>;

// User types
export interface User {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    is_active: boolean;
    is_verified: boolean;
    account_id: string;
    workspace_id: string;
    roles: Role[];  // Always Role objects for consistency
    permissions: Permission[];
    created_at: string;
    updated_at: string;
    last_login_at: string | null;
    metadata: UserMetadata;
    // Backend-provided display fields
    status_display?: string;
    last_login_at_display?: string;
    last_login_at_relative?: string;
    created_at_display?: string;
    updated_at_display?: string;
}

export interface Permission {
    id: string;
    name: string;
    resource: string;
    action: string;
    granted: boolean;
}

export interface UserMetadata {
    phone?: string;
    avatar_url?: string;
    department?: string;
    department_id?: string;
    job_title?: string;
    timezone?: string;
    language?: string;
    location?: string;
    manager_id?: string;
    team?: string;
    employee_id?: string;
    hire_date?: string;
    [key: string]: any;
}

export interface UserQueryParams {
    search?: string;
    role?: string;
    status?: string;
    workspace_id?: string;
    page?: number;
    page_size?: number;
}

export type GetUsersResponse = ApiResponse<User[]>;

// Single user response
export type GetUserResponse = ApiResponse<User>;

// Update user request
export interface UpdateUserRequest {
    first_name?: string;
    last_name?: string;
    roles?: string[];
    is_active?: boolean;
    workspace_id?: string;
    metadata?: UserMetadata;
}

// Update user response
export type UpdateUserResponse = ApiResponse<User>;

// Role types
export interface Role {
    id: string;
    name: string;
    description: string;
    permissions: string[];
    is_system_role: boolean;
    is_active: boolean;
    account_id: string;
    created_at: string;
    updated_at: string;
    created_by?: string | null;
    updated_by?: string | null;
    // Optional fields for compatibility
    slug?: string;
    user_count?: number;
}

export interface RoleQueryParams {
    page?: number;
    page_size?: number;
    search?: string;
    workspace_id?: string;
    include_parent_roles?: boolean;
}

// GetRolesResponse now returns data as array directly
export type GetRolesResponse = ApiResponse<Role[]>;

export interface CreateRoleRequest {
    name: string;
    description: string;
    permissions: string[];
    is_system_role: boolean;
    is_active: boolean;
}

export type CreateRoleResponse = ApiResponse<Role>;

export interface UpdateRoleRequest {
    name: string;
    description: string;
    permissions: string[];
    is_system_role: boolean;
    is_active: boolean;
}

export type UpdateRoleResponse = ApiResponse<Role>;

// Delete role response types
export interface DeleteRoleSuccessData {
    deleted: boolean;
}

// Delete role response types
export interface DeleteRoleErrorDetail {
    message: string;
    code: string;
    field: string;
    metadata?: {
        assigned_users_count?: number;
        [key: string]: any;
    };
    suggestions?: string[];
}

export interface DeleteRoleSuccessResponse extends ApiResponse<DeleteRoleSuccessData> {
    role_meta?: {
        role_id: string;
        soft_delete: boolean;
    };
}

export interface DeleteRoleErrorResponse {
    detail: DeleteRoleErrorDetail;
}

export type DeleteRoleResponse = DeleteRoleSuccessResponse;

// Delete department response types
export interface DeleteDepartmentResponse extends ApiResponse<{ deleted: boolean }> {
    // Response matches the API: success, data: { deleted: true }, message, timestamp
}

// ============================================================================
// Playbook types
// ============================================================================

export interface PlaybookNavigationTab {
    id: string;
    label: string;
    route: string;
    description?: string;
    icon?: string;
    children?: PlaybookNavigationTab[]; // For nested submenus (e.g., Workflow > Definitions/Runs)
}

export interface PlaybookManifest {
    forms?: Array<{
        entity: string;
        fields: Array<{
            name: string;
            type: string;
            required?: boolean;
            [key: string]: any;
        }>;
    }>;
    workflows?: Array<{
        id: string;
        name: string;
        trigger: string;
        steps: Array<{
            id: string;
            name: string;
            type: string;
            [key: string]: any;
        }>;
    }>;
    agents?: Array<{
        id: string;
        name: string;
        model: string;
        purpose: string;
        [key: string]: any;
    }>;
    navigation?: PlaybookNavigationTab[]; // Dynamic navigation tabs from backend
    [key: string]: any;
}

export interface Playbook {
    id: string;
    code: string;
    slug: string;
    name: string;
    version: string;
    domain: string | null;
    description: string | null;
    is_custom: boolean;
    status: 'draft' | 'active' | 'inactive' | 'archived';
    workspace_id: string | null;
    department_id: string | null;
    manifest: PlaybookManifest;
    created_at: string;
    updated_at: string;
    created_by: string | null;
    updated_by: string | null;
}

export interface PlaybookCreateRequest {
    code: string;
    name: string;
    version: string;
    domain?: string;
    description?: string;
    manifest: PlaybookManifest;
    status?: 'draft' | 'active' | 'inactive' | 'archived';
    workspace_id?: string;
    department_id?: string;
}

export interface PlaybookUpdateRequest {
    name?: string;
    version?: string;
    domain?: string;
    description?: string;
    manifest?: PlaybookManifest;
    status?: 'draft' | 'active' | 'inactive' | 'archived';
    workspace_id?: string;
    department_id?: string;
}

export interface PlaybookQueryParams {
    workspace_id?: string;
    department_id?: string;
    domain?: string;
    status?: string;
    is_custom?: boolean;
    page?: number;
    page_size?: number;
}

export interface PlaybookSeedResult {
    code: string;
    version: string;
}

export interface PlaybookSeedData {
    created: PlaybookSeedResult[];
    updated: PlaybookSeedResult[];
    skipped: PlaybookSeedResult[];
    summary: {
        created_count: number;
        updated_count: number;
        skipped_count: number;
    };
}

export type GetPlaybooksResponse = ApiResponse<Playbook[]>;
export type GetPlaybookResponse = ApiResponse<Playbook>;
export type CreatePlaybookResponse = ApiResponse<Playbook>;
export type UpdatePlaybookResponse = ApiResponse<Playbook>;
export type DeletePlaybookResponse = ApiResponse<{ deleted: boolean }>;
export type SeedPlaybooksResponse = ApiResponse<PlaybookSeedData>;