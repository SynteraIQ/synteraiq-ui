import { env } from '../config/env';
import { getTestAuthToken } from './auth-helper';

export interface ApiTestResult {
  success: boolean;
  endpoint: string;
  status: number;
  responseTime: number;
  error?: string;
  data?: any;
}

export class ApiUtils {
  private static baseUrl = env.API_URL;
  private static timeout = 3000; // 3 seconds timeout

  /**
   * Test API connectivity with fast timeout
   */
  static async testApiConnection(): Promise<ApiTestResult> {
    const startTime = Date.now();
    const endpoint = '/health';
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const responseTime = Date.now() - startTime;
      const data = await response.json().catch(() => ({}));

      return {
        success: response.ok,
        endpoint,
        status: response.status,
        responseTime,
        data: response.ok ? data : undefined,
        error: response.ok ? undefined : data.detail || data.message || 'Unknown error',
      };
    } catch (error: any) {
      const responseTime = Date.now() - startTime;
      let errorMessage = 'Network error';
      
      if (error.name === 'AbortError') {
        errorMessage = `Timeout after ${this.timeout}ms`;
      } else if (error.message) {
        errorMessage = error.message;
      }

      return {
        success: false,
        endpoint,
        status: 0,
        responseTime,
        error: errorMessage,
      };
    }
  }

  /**
   * Test projects endpoint with fast timeout
   */
  static async testProjectsEndpoint(): Promise<ApiTestResult> {
    const startTime = Date.now();
    const endpoint = '/capex/aop/projects';
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const token = await this.getAuthToken();
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const responseTime = Date.now() - startTime;
      const data = await response.json().catch(() => ({}));

      return {
        success: response.ok,
        endpoint,
        status: response.status,
        responseTime,
        data: response.ok ? data : undefined,
        error: response.ok ? undefined : data.detail || data.message || 'Unknown error',
      };
    } catch (error: any) {
      const responseTime = Date.now() - startTime;
      let errorMessage = 'Network error';
      
      if (error.name === 'AbortError') {
        errorMessage = `Timeout after ${this.timeout}ms`;
      } else if (error.message) {
        errorMessage = error.message;
      }

      return {
        success: false,
        endpoint,
        status: 0,
        responseTime,
        error: errorMessage,
      };
    }
  }

  /**
   * Quick connectivity test (fastest possible)
   */
  static async quickConnectivityTest(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout

      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Get authentication token
   */
  private static async getAuthToken(): Promise<string | null> {
    return await getTestAuthToken();
  }

  /**
   * Get API base URL
   */
  static getBaseUrl(): string | undefined {
    return this.baseUrl;
  }

  /**
   * Format API endpoint URL
   */
  static formatEndpoint(endpoint: string): string {
    return `${this.baseUrl}${endpoint}`;
  }

  /**
   * Log API request for debugging
   */
  static logApiRequest(method: string, endpoint: string, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.log(`🌐 API Request: ${method} ${this.formatEndpoint(endpoint)}`, data || '');
    }
  }

  /**
   * Log API response for debugging
   */
  static logApiResponse(method: string, endpoint: string, status: number, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      const statusColor = status >= 200 && status < 300 ? '🟢' : '🔴';
      console.log(`${statusColor} API Response: ${method} ${this.formatEndpoint(endpoint)} (${status})`, data || '');
    }
  }

  /**
   * Log API error for debugging
   */
  static logApiError(method: string, endpoint: string, error: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.error(`🔴 API Error: ${method} ${this.formatEndpoint(endpoint)}`, error);
    }
  }
}

/**
 * Test all API endpoints with optimized timeouts
 */
export async function testAllEndpoints(): Promise<{
  health: ApiTestResult;
  projects: ApiTestResult;
  summary: {
    totalTests: number;
    passed: number;
    failed: number;
    averageResponseTime: number;
  };
}> {
  // Run tests in parallel for faster results
  const [healthResult, projectsResult] = await Promise.allSettled([
    ApiUtils.testApiConnection(),
    ApiUtils.testProjectsEndpoint(),
  ]);

  const health = healthResult.status === 'fulfilled' ? healthResult.value : {
    success: false,
    endpoint: '/health',
    status: 0,
    responseTime: 0,
    error: healthResult.reason?.message || 'Promise rejected',
  };

  const projects = projectsResult.status === 'fulfilled' ? projectsResult.value : {
    success: false,
    endpoint: '/capex/aop/projects',
    status: 0,
    responseTime: 0,
    error: projectsResult.reason?.message || 'Promise rejected',
  };

  const results = [health, projects];
  const passed = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const averageResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;

  return {
    health,
    projects,
    summary: {
      totalTests: results.length,
      passed,
      failed,
      averageResponseTime: Math.round(averageResponseTime),
    },
  };
}

/**
 * Quick API status check
 */
export async function quickApiStatus(): Promise<{
  isConnected: boolean;
  responseTime: number;
  error?: string;
}> {
  const startTime = Date.now();
  
  try {
    const isConnected = await ApiUtils.quickConnectivityTest();
    const responseTime = Date.now() - startTime;
    
    return {
      isConnected,
      responseTime,
    };
  } catch (error: any) {
    const responseTime = Date.now() - startTime;
    return {
      isConnected: false,
      responseTime,
      error: error.message || 'Unknown error',
    };
  }
} 