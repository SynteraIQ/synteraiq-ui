import { buildQueryString, FetchClient, FetchClientOptions } from '@synteraiq/design-system';
import { MockComplianceIQClient, mockInviteUserResponse } from './mocks';
import {
    GetWorkspacesResponse,
    InviteUserRequest,
    InviteUserResponse,
    GetDepartmentsResponse,
    DepartmentQueryParams
} from './types';



export class ComplianceIQClient extends FetchClient {
    constructor(options: FetchClientOptions) {
        super(options);
    }

    user = {
        login: (email: string, password: string) => this.fetch('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),
        invite: (data: InviteUserRequest): Promise<InviteUserResponse> => {
            return new MockComplianceIQClient().inviteUser(data);
            // return this.fetch('/users/invite', {
            //     method: 'POST',
            //     body: JSON.stringify(data),
            // })
        }
    }

    workspace = {
        getWorkspaces: (): Promise<GetWorkspacesResponse> => this.fetch('/core/workspaces')
    }

    department = {
        getDepartments: (params?: DepartmentQueryParams): Promise<GetDepartmentsResponse> => {
            return new MockComplianceIQClient().getDepartments(params);
            // const queryString = params ? buildQueryString(params as Record<string, any>) : '';
            // return this.fetch(`/departments${queryString}`);
        }
    }
}