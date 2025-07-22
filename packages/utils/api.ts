// API utilities for Beezops applications

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  success: boolean;
}

export async function apiRequest<T = any>(
  url: string,
  options: RequestInit = {},
  params?: Record<string, any>
): Promise<Response> {
  const queryString = params
    ? `?${new URLSearchParams(params).toString()}`
    : "";
  const fullUrl = `${url}${queryString}`;

  const defaultOptions: RequestInit = {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  };

  return fetch(fullUrl, { ...defaultOptions, ...options });
}

export function handleApiError(error: any): string {
  if (error?.response?.data?.detail) {
    return error.response.data.detail;
  }
  if (error?.message) {
    return error.message;
  }
  return "An unexpected error occurred";
}
