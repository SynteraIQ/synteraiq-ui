export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001',
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      VALIDATE: '/auth/validate',
      ME: '/auth/me',
      REFRESH: '/auth/refresh',
      LOGOUT: '/auth/logout'
    },
    ACCOUNTS: {
      SIGNUP: '/accounts/signup-requests',
      PROVISION: '/accounts/signup-requests/{id}/provision',
      APPROVE: '/accounts/signup-requests/{id}/approve',
      GET: '/accounts/signup-requests/{id}'
    },
    CAPEX: {
      PROPOSALS: '/capex/proposals',
      AOP: '/capex/aop',
      APPROVALS: '/capex/approvals',
      PROJECTS: '/capex/projects',
      WORKFLOWS: '/capex/workflows'
    },
    ADMIN: {
      SCHEMAS: '/admin/schemas',
      USERS: '/admin/users',
      ORGANIZATIONS: '/admin/organizations',
      SETTINGS: '/admin/settings'
    }
  }
} as const

export async function apiRequest(
  endpoint: string,
  options: RequestInit = {},
  params?: Record<string, string>,
  onError?: (error: any) => void
): Promise<Response> {
  const url = new URL(`${API_CONFIG.BASE_URL}${endpoint}`)
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })
  }

  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  }

  try {
    const response = await fetch(url.toString(), config)
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Network error' }))
      if (onError) onError(error)
      throw new Error(error.message || `HTTP error! status: ${response.status}`)
    }
    
    return response
  } catch (error) {
    if (onError) onError(error)
    throw error
  }
} 