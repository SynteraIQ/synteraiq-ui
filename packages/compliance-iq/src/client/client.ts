import { GetWorkspacesResponse } from './types';

interface Options {
    baseUrl?: string;
    accessToken?: string | null;
    refreshToken?: string | null;
}

export class ComplianceIQClient {
    private baseUrl: string;
    private accessToken?: string;

    constructor(options: Options) {
        this.baseUrl = options.baseUrl || 'http://localhost:8000/api/v1';
        this.accessToken = options.accessToken || undefined;
    }

    private async fetch(endpoint: string, options: RequestInit = {}) {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...options.headers as Record<string, string>,
        };

        if (this.accessToken) {
            headers['Authorization'] = `Bearer ${this.accessToken}`;
        }

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            ...options,
            headers,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => null);
            throw new Error(error?.detail || error?.message || 'Request failed');
        }

        return response.json();
    }

    user = {
        login: (email: string, password: string) => this.fetch('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        })
    }

    workspace = {
        getWorkspaces: (): Promise<GetWorkspacesResponse> => this.fetch('/core/workspaces')
    }
}