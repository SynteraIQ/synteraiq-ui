import { 
    InviteUserRequest, 
    InviteUserResponse, 
    Workspace, 
    GetWorkspacesResponse,
    Department,
    GetDepartmentsResponse,
    DepartmentQueryParams
} from './types';

// Mock data for user invitation
export const mockInviteUserRequest: InviteUserRequest = {
    email: 'newuser@example.com',
    first_name: 'New',
    last_name: 'User',
    role: 'member',
    workspace_ids: ['550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002'],
    department_id: '550e8400-e29b-41d4-a716-446655440003'
};

export const mockInviteUserResponse: InviteUserResponse = {
    success: true,
    data: {
        invitation_id: '550e8400-e29b-41d4-a716-446655440004',
        email: 'newuser@example.com',
        status: 'pending',
        expires_at: '2024-03-22T00:00:00Z'
    },
    message: 'User invitation sent successfully',
    timestamp: new Date().toISOString()
};

// Mock workspace data
export const mockWorkspace: Workspace = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Default Workspace',
    slug: 'default-workspace',
    description: 'The primary workspace for the organization',
    account_id: '550e8400-e29b-41d4-a716-446655440005',
    is_default: true,
    is_active: true,
    settings: {
        theme: 'light',
        notifications_enabled: true
    },
    member_count: 25,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-03-01T00:00:00Z',
    created_by: '550e8400-e29b-41d4-a716-446655440006'
};

export const mockGetWorkspacesResponse: GetWorkspacesResponse = {
    success: true,
    data: [
        mockWorkspace,
        {
            ...mockWorkspace,
            id: '550e8400-e29b-41d4-a716-446655440002',
            name: 'Engineering Workspace',
            slug: 'engineering-workspace',
            description: 'Workspace for the engineering team',
            is_default: false,
            member_count: 12
        }
    ],
    message: 'Workspaces retrieved successfully',
    timestamp: new Date().toISOString(),
    meta: {
        pagination: {
            page: 1,
            page_size: 10,
            total: 2,
            total_pages: 1,
            has_next: false,
            has_prev: false
        }
    }
};

// Mock function to simulate API delay
export const mockApiDelay = (ms: number = 1000): Promise<void> => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

// Mock department data
export const mockDepartment: Department = {
    id: '550e8400-e29b-41d4-a716-446655440010',
    name: 'Engineering',
    code: 'ENG',
    description: 'Engineering department',
    parent_id: null,
    manager_id: '550e8400-e29b-41d4-a716-446655440011',
    manager_name: 'John Doe',
    employee_count: 50,
    level: 0,
    full_path: 'Engineering',
    is_active: true,
    cost_center: 'CC-001',
    annual_budget: '1000000',
    currency: 'USD'
};

export const mockGetDepartmentsResponse: GetDepartmentsResponse = {
    success: true,
    data: {
        items: [
            mockDepartment,
            {
                ...mockDepartment,
                id: '550e8400-e29b-41d4-a716-446655440012',
                name: 'Frontend Development',
                code: 'ENG-FE',
                description: 'Frontend development team',
                parent_id: mockDepartment.id,
                manager_id: '550e8400-e29b-41d4-a716-446655440013',
                manager_name: 'Jane Smith',
                employee_count: 15,
                level: 1,
                full_path: 'Engineering > Frontend Development',
                cost_center: 'CC-001-FE',
                annual_budget: '300000'
            },
            {
                ...mockDepartment,
                id: '550e8400-e29b-41d4-a716-446655440014',
                name: 'Backend Development',
                code: 'ENG-BE',
                description: 'Backend development team',
                parent_id: mockDepartment.id,
                manager_id: '550e8400-e29b-41d4-a716-446655440015',
                manager_name: 'Bob Johnson',
                employee_count: 20,
                level: 1,
                full_path: 'Engineering > Backend Development',
                cost_center: 'CC-001-BE',
                annual_budget: '400000'
            }
        ],
        total: 10,
        page: 1,
        page_size: 20
    },
    message: 'Departments retrieved successfully',
    timestamp: new Date().toISOString()
};

// Mock client for testing
export class MockComplianceIQClient {
    async inviteUser(data: InviteUserRequest): Promise<InviteUserResponse> {
        await mockApiDelay(500);
        return {
            ...mockInviteUserResponse,
            data: {
                ...mockInviteUserResponse.data,
                email: data.email
            }
        };
    }

    async getWorkspaces(): Promise<GetWorkspacesResponse> {
        await mockApiDelay(500);
        return mockGetWorkspacesResponse;
    }

    async getDepartments(params?: DepartmentQueryParams): Promise<GetDepartmentsResponse> {
        await mockApiDelay(500);
        
        let filteredItems = [...mockGetDepartmentsResponse.data.items];
        
        // Apply filters based on params
        if (params?.search) {
            const searchLower = params.search.toLowerCase();
            filteredItems = filteredItems.filter(dept => 
                dept.name.toLowerCase().includes(searchLower) ||
                dept.code.toLowerCase().includes(searchLower)
            );
        }
        
        if (params?.parent_id !== undefined) {
            filteredItems = filteredItems.filter(dept => dept.parent_id === params.parent_id);
        }
        
        if (!params?.include_inactive) {
            filteredItems = filteredItems.filter(dept => dept.is_active);
        }
        
        // Apply pagination
        const page = params?.page || 1;
        const pageSize = params?.page_size || 20;
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedItems = filteredItems.slice(startIndex, endIndex);
        
        return {
            ...mockGetDepartmentsResponse,
            data: {
                items: paginatedItems,
                total: filteredItems.length,
                page,
                page_size: pageSize
            }
        };
    }
}