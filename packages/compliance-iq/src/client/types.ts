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

// Workspace-specific response
export type GetWorkspacesResponse = ApiResponse<Workspace[]>;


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
    id: string;
    name: string;
    code: string;
    description: string;
    parent_id: string | null;
    manager_id: string;
    manager_name: string;
    employee_count: number;
    level: number;
    full_path: string;
    is_active: boolean;
    cost_center: string;
    annual_budget: string;
    currency: string;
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