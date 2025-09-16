import {
    InviteUserRequest,
    InviteUserResponse,
    Workspace,
    GetWorkspacesResponse,
    Department,
    GetDepartmentsResponse,
    DepartmentQueryParams,
    User,
    GetUsersResponse,
    UserQueryParams,
    GetUserResponse,
    UpdateUserRequest,
    UpdateUserResponse,
    Role,
    RoleQueryParams,
    GetRolesResponse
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

// Mock users data
export const mockUsers: User[] = [
    {
        id: '550e8400-e29b-41d4-a716-446655440100',
        email: 'john.doe@synteraiq.com',
        first_name: 'John',
        last_name: 'Doe',
        full_name: 'John Doe',
        is_active: true,
        is_verified: true,
        account_id: '550e8400-e29b-41d4-a716-446655440005',
        workspace_id: '550e8400-e29b-41d4-a716-446655440001',
        roles: ['admin'],
        permissions: [
            { id: 'p1', name: 'users.manage', resource: 'users', action: 'manage', granted: true },
            { id: 'p2', name: 'workspaces.manage', resource: 'workspaces', action: 'manage', granted: true }
        ],
        created_at: '2024-01-15T08:00:00Z',
        updated_at: '2024-03-15T10:30:00Z',
        last_login_at: '2024-03-20T14:22:00Z',
        metadata: {
            department: 'Engineering',
            department_id: '550e8400-e29b-41d4-a716-446655440010',
            job_title: 'VP of Engineering',
            phone: '+1-555-0100',
            location: 'San Francisco, CA',
            employee_id: 'EMP-001',
            hire_date: '2020-01-15',
            timezone: 'America/Los_Angeles'
        }
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440101',
        email: 'jane.smith@synteraiq.com',
        first_name: 'Jane',
        last_name: 'Smith',
        full_name: 'Jane Smith',
        is_active: true,
        is_verified: true,
        account_id: '550e8400-e29b-41d4-a716-446655440005',
        workspace_id: '550e8400-e29b-41d4-a716-446655440001',
        roles: ['manager'],
        permissions: [
            { id: 'p3', name: 'users.view', resource: 'users', action: 'view', granted: true },
            { id: 'p4', name: 'reports.manage', resource: 'reports', action: 'manage', granted: true }
        ],
        created_at: '2024-01-20T09:00:00Z',
        updated_at: '2024-03-18T11:45:00Z',
        last_login_at: '2024-03-20T09:15:00Z',
        metadata: {
            department: 'Finance',
            department_id: '550e8400-e29b-41d4-a716-446655440020',
            job_title: 'Finance Manager',
            phone: '+1-555-0101',
            location: 'New York, NY',
            employee_id: 'EMP-002',
            hire_date: '2021-03-10',
            manager_id: '550e8400-e29b-41d4-a716-446655440100',
            timezone: 'America/New_York'
        }
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440102',
        email: 'bob.wilson@synteraiq.com',
        first_name: 'Bob',
        last_name: 'Wilson',
        full_name: 'Bob Wilson',
        is_active: false,
        is_verified: true,
        account_id: '550e8400-e29b-41d4-a716-446655440005',
        workspace_id: '550e8400-e29b-41d4-a716-446655440001',
        roles: ['user'],
        permissions: [
            { id: 'p5', name: 'users.view', resource: 'users', action: 'view', granted: true }
        ],
        created_at: '2023-12-20T10:00:00Z',
        updated_at: '2024-02-10T15:20:00Z',
        last_login_at: '2024-02-10T15:20:00Z',
        metadata: {
            department: 'Sales',
            department_id: '550e8400-e29b-41d4-a716-446655440030',
            job_title: 'Sales Representative',
            phone: '+1-555-0102',
            location: 'Chicago, IL',
            employee_id: 'EMP-003',
            hire_date: '2023-06-01',
            timezone: 'America/Chicago'
        }
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440103',
        email: 'alice.johnson@synteraiq.com',
        first_name: 'Alice',
        last_name: 'Johnson',
        full_name: 'Alice Johnson',
        is_active: true,
        is_verified: true,
        account_id: '550e8400-e29b-41d4-a716-446655440005',
        workspace_id: '550e8400-e29b-41d4-a716-446655440001',
        roles: ['manager', 'sme'],
        permissions: [
            { id: 'p6', name: 'users.manage', resource: 'users', action: 'manage', granted: true },
            { id: 'p7', name: 'compliance.manage', resource: 'compliance', action: 'manage', granted: true }
        ],
        created_at: '2023-11-15T08:30:00Z',
        updated_at: '2024-03-19T16:00:00Z',
        last_login_at: '2024-03-20T08:45:00Z',
        metadata: {
            department: 'HR',
            department_id: '550e8400-e29b-41d4-a716-446655440040',
            job_title: 'HR Director',
            phone: '+1-555-0103',
            location: 'Boston, MA',
            employee_id: 'EMP-004',
            hire_date: '2022-08-15',
            timezone: 'America/New_York'
        }
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440104',
        email: 'charlie.brown@synteraiq.com',
        first_name: 'Charlie',
        last_name: 'Brown',
        full_name: 'Charlie Brown',
        is_active: true,
        is_verified: false,
        account_id: '550e8400-e29b-41d4-a716-446655440005',
        workspace_id: '550e8400-e29b-41d4-a716-446655440001',
        roles: ['user'],
        permissions: [],
        created_at: '2024-03-15T14:00:00Z',
        updated_at: '2024-03-15T14:00:00Z',
        last_login_at: null,
        metadata: {
            department: 'Marketing',
            department_id: '550e8400-e29b-41d4-a716-446655440050',
            job_title: 'Marketing Coordinator',
            location: 'Remote',
            timezone: 'America/Los_Angeles'
        }
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440105',
        email: 'sarah.connor@synteraiq.com',
        first_name: 'Sarah',
        last_name: 'Connor',
        full_name: 'Sarah Connor',
        is_active: true,
        is_verified: true,
        account_id: '550e8400-e29b-41d4-a716-446655440005',
        workspace_id: '550e8400-e29b-41d4-a716-446655440002',
        roles: ['admin', 'operator'],
        permissions: [
            { id: 'p8', name: 'security.manage', resource: 'security', action: 'manage', granted: true },
            { id: 'p9', name: 'audit.view', resource: 'audit', action: 'view', granted: true }
        ],
        created_at: '2023-10-12T07:00:00Z',
        updated_at: '2024-03-20T12:00:00Z',
        last_login_at: '2024-03-20T11:30:00Z',
        metadata: {
            department: 'Security',
            department_id: '550e8400-e29b-41d4-a716-446655440060',
            job_title: 'Chief Security Officer',
            phone: '+1-555-0105',
            location: 'Washington, DC',
            employee_id: 'EMP-005',
            hire_date: '2021-10-01',
            timezone: 'America/New_York'
        }
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440106',
        email: 'mike.ross@synteraiq.com',
        first_name: 'Mike',
        last_name: 'Ross',
        full_name: 'Mike Ross',
        is_active: true,
        is_verified: true,
        account_id: '550e8400-e29b-41d4-a716-446655440005',
        workspace_id: '550e8400-e29b-41d4-a716-446655440001',
        roles: ['user', 'viewer'],
        permissions: [
            { id: 'p10', name: 'legal.view', resource: 'legal', action: 'view', granted: true }
        ],
        created_at: '2023-09-05T09:30:00Z',
        updated_at: '2024-03-18T14:15:00Z',
        last_login_at: '2024-03-19T10:00:00Z',
        metadata: {
            department: 'Legal',
            department_id: '550e8400-e29b-41d4-a716-446655440070',
            job_title: 'Legal Counsel',
            phone: '+1-555-0106',
            location: 'Los Angeles, CA',
            employee_id: 'EMP-006',
            hire_date: '2023-09-01',
            manager_id: '550e8400-e29b-41d4-a716-446655440103',
            timezone: 'America/Los_Angeles'
        }
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440107',
        email: 'rachel.green@synteraiq.com',
        first_name: 'Rachel',
        last_name: 'Green',
        full_name: 'Rachel Green',
        is_active: false,
        is_verified: true,
        account_id: '550e8400-e29b-41d4-a716-446655440005',
        workspace_id: '550e8400-e29b-41d4-a716-446655440001',
        roles: ['manager'],
        permissions: [
            { id: 'p11', name: 'marketing.manage', resource: 'marketing', action: 'manage', granted: true }
        ],
        created_at: '2023-08-20T11:00:00Z',
        updated_at: '2024-01-15T09:30:00Z',
        last_login_at: '2024-01-15T09:30:00Z',
        metadata: {
            department: 'Marketing',
            department_id: '550e8400-e29b-41d4-a716-446655440050',
            job_title: 'Marketing Manager',
            phone: '+1-555-0107',
            location: 'Seattle, WA',
            employee_id: 'EMP-007',
            hire_date: '2023-08-15',
            timezone: 'America/Los_Angeles'
        }
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440108',
        email: 'david.kim@synteraiq.com',
        first_name: 'David',
        last_name: 'Kim',
        full_name: 'David Kim',
        is_active: true,
        is_verified: true,
        account_id: '550e8400-e29b-41d4-a716-446655440005',
        workspace_id: '550e8400-e29b-41d4-a716-446655440001',
        roles: ['operator', 'sme'],
        permissions: [
            { id: 'p12', name: 'operations.manage', resource: 'operations', action: 'manage', granted: true },
            { id: 'p13', name: 'analytics.view', resource: 'analytics', action: 'view', granted: true }
        ],
        created_at: '2023-07-10T08:00:00Z',
        updated_at: '2024-03-20T15:45:00Z',
        last_login_at: '2024-03-20T13:20:00Z',
        metadata: {
            department: 'Operations',
            department_id: '550e8400-e29b-41d4-a716-446655440080',
            job_title: 'Operations Manager',
            phone: '+1-555-0108',
            location: 'Austin, TX',
            employee_id: 'EMP-008',
            hire_date: '2023-07-01',
            timezone: 'America/Chicago'
        }
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440109',
        email: 'emma.williams@synteraiq.com',
        first_name: 'Emma',
        last_name: 'Williams',
        full_name: 'Emma Williams',
        is_active: true,
        is_verified: false,
        account_id: '550e8400-e29b-41d4-a716-446655440005',
        workspace_id: '550e8400-e29b-41d4-a716-446655440002',
        roles: ['user'],
        permissions: [],
        created_at: '2024-03-18T10:00:00Z',
        updated_at: '2024-03-18T10:00:00Z',
        last_login_at: null,
        metadata: {
            department: 'Product',
            department_id: '550e8400-e29b-41d4-a716-446655440090',
            job_title: 'Product Designer',
            location: 'Remote',
            timezone: 'Europe/London'
        }
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440110',
        email: 'alex.turner@synteraiq.com',
        first_name: 'Alex',
        last_name: 'Turner',
        full_name: 'Alex Turner',
        is_active: true,
        is_verified: true,
        account_id: '550e8400-e29b-41d4-a716-446655440005',
        workspace_id: '550e8400-e29b-41d4-a716-446655440001',
        roles: ['admin'],
        permissions: [
            { id: 'p14', name: 'system.admin', resource: 'system', action: 'admin', granted: true }
        ],
        created_at: '2023-06-01T07:30:00Z',
        updated_at: '2024-03-20T16:30:00Z',
        last_login_at: '2024-03-20T16:00:00Z',
        metadata: {
            department: 'IT',
            department_id: '550e8400-e29b-41d4-a716-446655440095',
            job_title: 'System Administrator',
            phone: '+1-555-0110',
            location: 'Denver, CO',
            employee_id: 'EMP-010',
            hire_date: '2023-06-01',
            timezone: 'America/Denver'
        }
    }
];

export const mockGetUsersResponse: GetUsersResponse = {
    success: true,
    message: 'Found 11 users',
    data: mockUsers,
    timestamp: new Date().toISOString(),
    meta: {
        pagination: {
            page: 1,
            page_size: 20,
            total: 11,
            total_pages: 1,
            has_next: false,
            has_prev: false
        }
    }
};

// Mock roles data
export const mockRoles: Role[] = [
    {
        id: '550e8400-e29b-41d4-a716-446655440201',
        name: 'Admin',
        slug: 'admin',
        description: 'Full system administrator with all permissions',
        permissions: [
            'user.create',
            'user.read',
            'user.update',
            'user.delete',
            'workspace.manage',
            'settings.manage',
            'audit.view',
            'reports.manage'
        ],
        user_count: 2,
        is_system: true,
        created_at: '2024-01-01T00:00:00Z'
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440202',
        name: 'Manager',
        slug: 'manager',
        description: 'Team manager with department management capabilities',
        permissions: [
            'user.read',
            'user.update',
            'reports.manage',
            'department.manage',
            'compliance.manage'
        ],
        user_count: 4,
        is_system: true,
        created_at: '2024-01-01T00:00:00Z'
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440203',
        name: 'User',
        slug: 'user',
        description: 'Standard user with basic access',
        permissions: [
            'user.read',
            'profile.update',
            'reports.view'
        ],
        user_count: 3,
        is_system: true,
        created_at: '2024-01-01T00:00:00Z'
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440204',
        name: 'Viewer',
        slug: 'viewer',
        description: 'Read-only access to the system',
        permissions: [
            'user.read',
            'reports.view',
            'audit.view'
        ],
        user_count: 1,
        is_system: true,
        created_at: '2024-01-01T00:00:00Z'
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440205',
        name: 'Operator',
        slug: 'operator',
        description: 'System operator with operational permissions',
        permissions: [
            'operations.manage',
            'analytics.view',
            'reports.manage',
            'audit.view'
        ],
        user_count: 2,
        is_system: true,
        created_at: '2024-01-01T00:00:00Z'
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440206',
        name: 'SME',
        slug: 'sme',
        description: 'Subject Matter Expert with specialized access',
        permissions: [
            'compliance.manage',
            'reports.manage',
            'analytics.view',
            'user.read'
        ],
        user_count: 2,
        is_system: false,
        created_at: '2024-01-15T00:00:00Z'
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440207',
        name: 'Auditor',
        slug: 'auditor',
        description: 'Internal auditor with audit trail access',
        permissions: [
            'audit.view',
            'reports.view',
            'compliance.view',
            'user.read'
        ],
        user_count: 0,
        is_system: false,
        created_at: '2024-02-01T00:00:00Z'
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440208',
        name: 'Security Admin',
        slug: 'security-admin',
        description: 'Security administrator with security management permissions',
        permissions: [
            'security.manage',
            'audit.view',
            'user.manage',
            'settings.security'
        ],
        user_count: 1,
        is_system: false,
        created_at: '2024-02-15T00:00:00Z'
    }
];

export const mockGetRolesResponse: GetRolesResponse = {
    success: true,
    data: {
        items: mockRoles,
        total: mockRoles.length,
        page: 1,
        page_size: 20
    },
    message: 'Roles retrieved successfully',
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

    async getUsers(params?: UserQueryParams): Promise<GetUsersResponse> {
        await mockApiDelay(500);

        let filteredUsers = [...mockUsers];

        // Apply search filter
        if (params?.search) {
            const searchLower = params.search.toLowerCase();
            filteredUsers = filteredUsers.filter(user =>
                user.first_name.toLowerCase().includes(searchLower) ||
                user.last_name.toLowerCase().includes(searchLower) ||
                user.full_name.toLowerCase().includes(searchLower) ||
                user.email.toLowerCase().includes(searchLower) ||
                user.metadata.department?.toLowerCase().includes(searchLower) ||
                user.metadata.job_title?.toLowerCase().includes(searchLower)
            );
        }

        // Apply role filter
        if (params?.role) {
            filteredUsers = filteredUsers.filter(user =>
                user.roles.includes(params.role || '')
            );
        }

        // Apply status filter
        if (params?.status) {
            switch (params.status) {
                case 'active':
                    filteredUsers = filteredUsers.filter(user => user.is_active && user.is_verified);
                    break;
                case 'inactive':
                    filteredUsers = filteredUsers.filter(user => !user.is_active);
                    break;
                case 'pending':
                case 'invited':
                    filteredUsers = filteredUsers.filter(user => user.is_active && !user.is_verified);
                    break;
                case 'suspended':
                    filteredUsers = filteredUsers.filter(user => !user.is_active && user.is_verified);
                    break;
            }
        }

        // Apply workspace filter
        if (params?.workspace_id) {
            filteredUsers = filteredUsers.filter(user =>
                user.workspace_id === params.workspace_id
            );
        }

        // Apply pagination
        const page = params?.page || 1;
        const pageSize = params?.page_size || 20;
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
        return {
            success: true,
            message: `Found ${filteredUsers.length} users`,
            data: paginatedUsers,
            timestamp: new Date().toISOString(),
            meta: {
                pagination: {
                    page,
                    page_size: pageSize,
                    total: filteredUsers.length,
                    total_pages: Math.ceil(filteredUsers.length / pageSize),
                    has_next: endIndex < filteredUsers.length,
                    has_prev: page > 1
                }
            }
        };
    }

    async getUser(userId: string): Promise<GetUserResponse> {
        await mockApiDelay(300);

        const user = mockUsers.find(u => u.id === userId);

        if (!user) {
            return {
                success: false,
                message: `User with ID ${userId} not found`,
                data: null as any,
                timestamp: new Date().toISOString()
            };
        }
        return {
            success: true,
            message: 'User retrieved successfully',
            data: user,
            timestamp: new Date().toISOString()
        };
    }

    async updateUser(userId: string, data: UpdateUserRequest): Promise<UpdateUserResponse> {
        await mockApiDelay(500);

        const userIndex = mockUsers.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            return {
                success: false,
                message: `User with ID ${userId} not found`,
                data: null as any,
                timestamp: new Date().toISOString()
            };
        }
        // Update the user data
        const updatedUser = {
            ...mockUsers[userIndex],
            ...(data.first_name && { first_name: data.first_name }),
            ...(data.last_name && { last_name: data.last_name }),
            ...(data.first_name && data.last_name && {
                full_name: `${data.first_name} ${data.last_name}`
            }),
            ...(data.roles && { roles: data.roles }),
            ...(data.is_active !== undefined && { is_active: data.is_active }),
            ...(data.workspace_id && { workspace_id: data.workspace_id }),
            ...(data.metadata && {
                metadata: { ...mockUsers[userIndex].metadata, ...data.metadata }
            }),
            updated_at: new Date().toISOString()
        };

        // Update the mock data (in a real app, this would be persisted)
        mockUsers[userIndex] = updatedUser;

        return {
            success: true,
            message: 'User updated successfully',
            data: updatedUser,
            timestamp: new Date().toISOString()
        };
    }

    async getRoles(params?: RoleQueryParams): Promise<GetRolesResponse> {
        await mockApiDelay(500);

        let filteredRoles = [...mockRoles];

        // Apply search filter
        if (params?.search) {
            const searchLower = params.search.toLowerCase();
            filteredRoles = filteredRoles.filter(role =>
                role.name.toLowerCase().includes(searchLower) ||
                role.slug.toLowerCase().includes(searchLower) ||
                role.description.toLowerCase().includes(searchLower)
            );
        }

        // Apply workspace filter if needed (for now all roles are available in all workspaces)
        // if (params?.workspace_id) {
        //     // Filter roles based on workspace if needed
        // }

        // Apply pagination
        const page = params?.page || 1;
        const pageSize = params?.page_size || 20;
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedRoles = filteredRoles.slice(startIndex, endIndex);

        return {
            success: true,
            data: {
                items: paginatedRoles,
                total: filteredRoles.length,
                page,
                page_size: pageSize
            },
            message: 'Roles retrieved successfully',
            timestamp: new Date().toISOString()
        };
    }
}