import { buildQueryString, FetchClient, FetchClientOptions } from '@synteraiq/design-system';
import {
    GetWorkspacesResponse,
    CreateWorkspaceRequest,
    CreateWorkspaceResponse,
    UpdateWorkspaceRequest,
    UpdateWorkspaceResponse,
    WorkspaceQueryParams,
    InviteUserRequest,
    InviteUserResponse,
    GetDepartmentsResponse,
    DepartmentQueryParams,
    CreateDepartmentRequest,
    CreateDepartmentResponse,
    GetUsersResponse,
    UserQueryParams,
    GetUserResponse,
    UpdateUserRequest,
    UpdateUserResponse,
    RoleQueryParams,
    GetRolesResponse,
    CreateRoleRequest,
    CreateRoleResponse,
    UpdateRoleRequest,
    UpdateRoleResponse,
    DeleteRoleResponse,
    UpdateDepartmentRequest,
    UpdateDepartmentResponse,
    DeleteDepartmentResponse
} from './types';



export class ComplianceIQClient extends FetchClient {
    constructor(options: FetchClientOptions) {
        super(options);
    }

    auth = {
        login: (email: string, password: string) => this.fetch('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),
    }

    users = {
        invite: (data: InviteUserRequest): Promise<InviteUserResponse> => {
            return this.fetch('/core/users/invite', {
                method: 'POST',
                body: JSON.stringify(data),
            })
        },
        list: (params?: UserQueryParams): Promise<GetUsersResponse> => {
            const queryString = params ? buildQueryString(params as Record<string, any>) : '';
            return this.fetch(`/core/users${queryString}`);
        },
        get: (userId: string): Promise<GetUserResponse> => {
            return this.fetch(`/core/users/${userId}`);
        },
        update: (userId: string, data: UpdateUserRequest): Promise<UpdateUserResponse> => {
            return this.fetch(`/core/users/${userId}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            })
        }
    }

    workspaces = {
        getWorkspaces: (params?: WorkspaceQueryParams): Promise<GetWorkspacesResponse> => {
            const queryString = params ? buildQueryString(params as Record<string, any>) : '';
            return this.fetch(`/core/workspaces${queryString}`);
        },
        create: (data: CreateWorkspaceRequest): Promise<CreateWorkspaceResponse> => {
            return this.fetch('/core/workspaces', {
                method: 'POST',
                body: JSON.stringify(data),
            });
        },
        update: (workspaceId: string, data: UpdateWorkspaceRequest): Promise<UpdateWorkspaceResponse> => {
            return this.fetch(`/core/workspaces/${workspaceId}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });
        }
    }

    departments = {
        getDepartments: (params?: DepartmentQueryParams): Promise<GetDepartmentsResponse> => {
            const queryString = params ? buildQueryString(params as Record<string, any>) : '';
            return this.fetch(`/core/departments${queryString}`);
        },
        create: (data: CreateDepartmentRequest): Promise<CreateDepartmentResponse> => {
            return this.fetch('/core/departments', {
                method: 'POST',
                body: JSON.stringify(data),
            });
        },
        update: (departmentId: string, data: UpdateDepartmentRequest): Promise<UpdateDepartmentResponse> => {
            return this.fetch(`/core/departments/${departmentId}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });
        },
        delete: (departmentId: string): Promise<DeleteDepartmentResponse> => {
            return this.fetch(`/core/departments/${departmentId}`, {
                method: 'DELETE',
            });
        }
    }

    roles = {
        list: (params?: RoleQueryParams): Promise<GetRolesResponse> => {
            const queryString = params ? buildQueryString(params as Record<string, any>) : '';
            return this.fetch(`/core/roles${queryString}`);
        },
        create: (data: CreateRoleRequest): Promise<CreateRoleResponse> => {
            return this.fetch('/core/roles', {
                method: 'POST',
                body: JSON.stringify(data),
            });
        },
        update: (roleId: string, data: UpdateRoleRequest): Promise<UpdateRoleResponse> => {
            return this.fetch(`/core/roles/${roleId}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });
        },
        delete: (roleId: string): Promise<DeleteRoleResponse> => {
            return this.fetch(`/core/roles/${roleId}`, {
                method: 'DELETE',
            });
        }
    }

    playbooks = {
        list: (params?: any): Promise<any> => {
            const queryString = params ? buildQueryString(params as Record<string, any>) : '';
            return this.fetch(`/core/playbooks${queryString}`);
        },
        get: (playbookId: string): Promise<any> => {
            return this.fetch(`/core/playbooks/${playbookId}`);
        },
        create: (data: any): Promise<any> => {
            return this.fetch('/core/playbooks', {
                method: 'POST',
                body: JSON.stringify(data),
            });
        },
        update: (playbookId: string, data: any): Promise<any> => {
            return this.fetch(`/core/playbooks/${playbookId}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });
        },
        delete: (playbookId: string): Promise<any> => {
            return this.fetch(`/core/playbooks/${playbookId}`, {
                method: 'DELETE',
            });
        },
        seed: (): Promise<any> => {
            return this.fetch('/core/playbooks/seed', {
                method: 'POST',
            });
        }
    }
}