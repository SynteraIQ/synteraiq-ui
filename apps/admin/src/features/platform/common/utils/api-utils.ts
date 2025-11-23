import { env } from '@/src/features/platform/common/config/env';

export interface ApiTestResult {
  success: boolean;
  endpoint: string;
  status: number;
  responseTime: number;
  error?: string;
  data?: unknown;
}

export class ApiUtils {
  private static baseUrl = env.API_URL;

  /**
   * Quick connectivity test (fastest possible)
   */
  static async quickConnectivityTest(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout

      const response = await fetch(`${this.baseUrl}/health`, {
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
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
  static logApiRequest(method: string, endpoint: string, data?: unknown): void {
    if (process.env.NODE_ENV === 'development') {
      console.log(`🌐 API Request: ${method} ${this.formatEndpoint(endpoint)}`, data || '');
    }
  }

  /**
   * Log API response for debugging
   */
  static logApiResponse(method: string, endpoint: string, status: number, data?: unknown): void {
    if (process.env.NODE_ENV === 'development') {
      const statusColor = status >= 200 && status < 300 ? '🟢' : '🔴';
      console.log(`${statusColor} API Response: ${method} ${this.formatEndpoint(endpoint)} (${status})`, data || '');
    }
  }

  /**
   * Log API error for debugging
   */
  static logApiError(method: string, endpoint: string, error: unknown): void {
    if (process.env.NODE_ENV === 'development') {
      console.error(`🔴 API Error: ${method} ${this.formatEndpoint(endpoint)}`, error);
    }
  }

  /**
   * Build query string from params object
   * Filters out undefined, null, and empty string values
   * Handles arrays by creating multiple parameters with the same key
   */
  static buildQueryString(params: Record<string, unknown>): string {
    const queryParams = new URLSearchParams();

    Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .forEach(([key, value]) => {
        if (Array.isArray(value)) {
          // Handle arrays by adding multiple parameters with the same key
          value.forEach((item) => {
            if (item !== undefined && item !== null && item !== '') {
              queryParams.append(key, String(item));
            }
          });
        } else {
          queryParams.append(key, String(value));
        }
      });

    const queryString = queryParams.toString();
    return queryString ? `?${queryString}` : '';
  }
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
  } catch (error) {
    const responseTime = Date.now() - startTime;
    return {
      isConnected: false,
      responseTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
} 