
export interface FetchClientOptions {
    baseUrl?: string;
    accessToken?: string | null;
    refreshToken?: string | null;
    onAccessTokenExpired?: () => Promise<string>;
}

export class FetchClient {
    private accessToken?: string;
    private baseUrl: string;
    private onAccessTokenExpired?: () => Promise<string>;

    constructor(options: FetchClientOptions) {
        this.accessToken = options.accessToken || undefined;
        this.baseUrl = options.baseUrl || 'http://localhost:8000/api/v1';
        this.onAccessTokenExpired = options.onAccessTokenExpired;
    }

    protected async fetch(endpoint: string, options: RequestInit = {}): Promise<any> {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...options.headers as Record<string, string>,
        };

        if (this.accessToken) {
            headers['Authorization'] = `Bearer ${this.accessToken}`;
        }

        const response = await globalThis.fetch(`${this.baseUrl}${endpoint}`, {
            ...options,
            headers,
        });

        // Handle access token expiration
        if (response.status === 401 && this.onAccessTokenExpired) {
            const newAccessToken = await this.onAccessTokenExpired();
            this.accessToken = newAccessToken;
            return this.fetch(endpoint, options);
        }

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            // Extract error message from nested structure
            const message = errorData?.detail?.message || errorData?.detail || errorData?.message || 'Request failed';

            // Create custom error that preserves all error details
            const error: any = new Error(message);
            error.status = response.status;
            error.statusText = response.statusText;
            error.detail = errorData?.detail;
            error.response = errorData;

            throw error;
        }

        return response.json();
    }
}