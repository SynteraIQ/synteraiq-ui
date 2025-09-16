import { buildQueryString, FetchClient, FetchClientOptions } from '@synteraiq/design-system';
import { MockComplianceIQClient, mockInviteUserResponse } from './mocks';
import {
    GetWorkspacesResponse,
    CreateWorkspaceRequest,
    CreateWorkspaceResponse,
    InviteUserRequest,
    InviteUserResponse,
    GetDepartmentsResponse,
    DepartmentQueryParams,
    GetUsersResponse,
    UserQueryParams,
    GetUserResponse,
    UpdateUserRequest,
    UpdateUserResponse,
    RoleQueryParams,
    GetRolesResponse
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
            return new MockComplianceIQClient().inviteUser(data);
            // return this.fetch('/users/invite', {
            //     method: 'POST',
            //     body: JSON.stringify(data),
            // })
        },
        list: (params?: UserQueryParams): Promise<GetUsersResponse> => {
            return new MockComplianceIQClient().getUsers(params);
            // const queryString = params ? buildQueryString(params as Record<string, any>) : '';
            // return this.fetch(`/api/v1/users${queryString}`);
        },
        get: (userId: string): Promise<GetUserResponse> => {
            return new MockComplianceIQClient().getUser(userId);
            // return this.fetch(`/api/v1/users/${userId}`);
        },
        update: (userId: string, data: UpdateUserRequest): Promise<UpdateUserResponse> => {
            return new MockComplianceIQClient().updateUser(userId, data);
            // return this.fetch(`/api/v1/users/${userId}`, {
            //     method: 'PUT',
            //     body: JSON.stringify(data),
            // })
        }
    }

    workspaces = {
        getWorkspaces: (): Promise<GetWorkspacesResponse> => this.fetch('/core/workspaces'),
        create: (data: CreateWorkspaceRequest): Promise<CreateWorkspaceResponse> => {
            return this.fetch('/core/workspaces', {
                method: 'POST',
                body: JSON.stringify(data),
            });
        }
    }

    departments = {
        getDepartments: (params?: DepartmentQueryParams): Promise<GetDepartmentsResponse> => {
            return new MockComplianceIQClient().getDepartments(params);
            // const queryString = params ? buildQueryString(params as Record<string, any>) : '';
            // return this.fetch(`/departments${queryString}`);
        }
    }

    roles = {
        list: (params?: RoleQueryParams): Promise<GetRolesResponse> => {
            return new MockComplianceIQClient().getRoles(params);
            // const queryString = params ? buildQueryString(params as Record<string, any>) : '';
            // return this.fetch(`/roles${queryString}`);
        }
    }
}