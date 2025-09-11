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

// Workspace-specific response
export type GetWorkspacesResponse = ApiResponse<Workspace[]>;