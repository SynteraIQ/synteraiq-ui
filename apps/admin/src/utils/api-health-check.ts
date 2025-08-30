/**
 * API Health Check Utility
 * Provides functions to check API connectivity and health status
 */

import { env } from '@/config/env';

export interface HealthCheckResult {
  isHealthy: boolean;
  message: string;
  responseTime?: number;
  error?: string;
}

/**
 * Check if the API server is reachable
 */
export async function checkApiHealth(timeout = 5000): Promise<HealthCheckResult> {
  const startTime = Date.now();
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(`${env.API_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    if (response.ok) {
      return {
        isHealthy: true,
        message: 'API server is healthy',
        responseTime,
      };
    } else {
      return {
        isHealthy: false,
        message: `API server returned ${response.status}: ${response.statusText}`,
        responseTime,
      };
    }
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    if (error instanceof Error && error.name === 'AbortError') {
      return {
        isHealthy: false,
        message: `API health check timeout after ${timeout}ms`,
        responseTime,
        error: 'timeout',
      };
    }
    
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      return {
        isHealthy: false,
        message: `Cannot connect to API server at ${env.API_URL}. Server may not be running.`,
        responseTime,
        error: 'connection_failed',
      };
    }
    
    return {
      isHealthy: false,
      message: error instanceof Error ? error.message : 'Unknown error',
      responseTime,
      error: 'unknown',
    };
  }
}

/**
 * Simple connectivity test that doesn't require a specific health endpoint
 */
export async function testApiConnectivity(timeout = 3000): Promise<HealthCheckResult> {
  const startTime = Date.now();
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    // Try to reach the API base URL - even a 404 means the server is running
    const response = await fetch(`${env.API_URL}/`, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    // Any HTTP response (even 404) means server is reachable
    return {
      isHealthy: true,
      message: `API server is reachable (${response.status})`,
      responseTime,
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      return {
        isHealthy: false,
        message: `API server at ${env.API_URL} is not reachable. Please check if the server is running.`,
        responseTime,
        error: 'connection_failed',
      };
    }
    
    return {
      isHealthy: false,
      message: error instanceof Error ? error.message : 'Unknown error',
      responseTime,
      error: 'unknown',
    };
  }
}