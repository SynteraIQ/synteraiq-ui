/**
 * Common error handling utilities for displaying backend errors
 */

import { toast } from 'sonner';

/**
 * Backend error structure
 */
interface BackendErrorDetail {
  message?: string;
  code?: string;
  required_permissions?: string[];
  missing_permissions?: string[];
  [key: string]: any;
}

interface BackendError extends Error {
  detail?: BackendErrorDetail;
  code?: string;
  status?: number;
}

/**
 * Parse error response from backend
 * Extracts detailed error information from response
 */
export async function parseErrorResponse(response: Response, defaultMessage: string): Promise<BackendError> {
  let errorDetail: BackendErrorDetail = { message: defaultMessage };
  
  try {
    const errorData = await response.json();
    errorDetail = errorData.detail || errorData;
  } catch {
    // If JSON parsing fails, use default message
    errorDetail = { message: defaultMessage };
  }
  
  // Create a detailed error object
  const error = new Error(errorDetail.message || defaultMessage) as BackendError;
  error.code = errorDetail.code;
  error.detail = errorDetail;
  error.status = response.status;
  
  return error;
}

/**
 * Build user-friendly error message from backend error
 */
export function buildErrorMessage(error: BackendError): {
  message: string;
  description?: string;
} {
  const errorDetail = error.detail || {};
  const errorCode = errorDetail.code || error.code;
  const baseMessage = errorDetail.message || error.message || 'An error occurred';
  
  let displayMessage = baseMessage;
  let description: string | undefined;
  
  // Handle specific error codes
  switch (errorCode) {
    case 'PERMISSION_DENIED':
      if (errorDetail.missing_permissions?.length) {
        displayMessage = `${baseMessage}: Missing permissions - ${errorDetail.missing_permissions.join(', ')}`;
      } else if (errorDetail.required_permissions?.length) {
        displayMessage = `${baseMessage} (Required: ${errorDetail.required_permissions.join(', ')})`;
      }
      description = 'Contact your administrator for access';
      break;
      
    case 'VALIDATION_ERROR':
      if (errorDetail.fields) {
        const fieldErrors = Object.entries(errorDetail.fields)
          .map(([field, error]) => `${field}: ${error}`)
          .join(', ');
        displayMessage = `${baseMessage}: ${fieldErrors}`;
      }
      break;
      
    case 'NOT_FOUND':
      displayMessage = errorDetail.resource 
        ? `${errorDetail.resource} not found`
        : baseMessage;
      break;
      
    case 'CONFLICT':
      displayMessage = errorDetail.conflict_reason || baseMessage;
      break;
      
    case 'RATE_LIMIT':
      displayMessage = 'Too many requests. Please try again later.';
      description = errorDetail.retry_after 
        ? `Try again in ${errorDetail.retry_after} seconds`
        : undefined;
      break;
      
    case 'UNAUTHORIZED':
      displayMessage = 'Your session has expired. Please login again.';
      break;
      
    default:
      // For other error codes, include the code in description
      if (errorCode) {
        description = `Error code: ${errorCode}`;
      }
  }
  
  return { message: displayMessage, description };
}

/**
 * Display error toast with proper formatting
 */
export function showErrorToast(error: BackendError | Error, options?: {
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}) {
  const backendError = error as BackendError;
  const { message, description } = buildErrorMessage(backendError);
  
  // Determine duration based on error severity
  const duration = options?.duration || (
    backendError.code === 'PERMISSION_DENIED' ? 5000 :
    backendError.status === 500 ? 6000 :
    4000
  );
  
  toast.error(message, {
    description,
    duration,
    action: options?.action,
  });
}

/**
 * Handle API error with standard error processing
 * Use this in catch blocks for consistent error handling
 */
export async function handleApiError(
  error: any,
  defaultMessage: string = 'An error occurred',
  options?: {
    showToast?: boolean;
    duration?: number;
    action?: {
      label: string;
      onClick: () => void;
    };
  }
): Promise<BackendError> {
  // If it's already a processed error, use it
  const backendError: BackendError = error.detail 
    ? error 
    : { 
        message: error.message || defaultMessage,
        detail: { message: error.message || defaultMessage }
      } as BackendError;
  
  // Log error for debugging
  console.error('API Error:', {
    message: backendError.message,
    code: backendError.code,
    detail: backendError.detail,
    status: backendError.status,
    stack: backendError.stack
  });
  
  // Show toast if requested (default: true)
  if (options?.showToast !== false) {
    showErrorToast(backendError, options);
  }
  
  return backendError;
}

/**
 * Extract error message for display (without toast)
 * Useful for inline error messages
 */
export function getErrorMessage(error: BackendError | Error): string {
  const { message } = buildErrorMessage(error as BackendError);
  return message;
}

/**
 * Check if error is a specific type
 */
export function isErrorCode(error: BackendError | Error, code: string): boolean {
  const backendError = error as BackendError;
  return backendError.code === code || backendError.detail?.code === code;
}

/**
 * Check if error is a permission error
 */
export function isPermissionError(error: BackendError | Error): boolean {
  return isErrorCode(error, 'PERMISSION_DENIED');
}

/**
 * Check if error is a validation error
 */
export function isValidationError(error: BackendError | Error): boolean {
  return isErrorCode(error, 'VALIDATION_ERROR');
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: any): boolean {
  return error.name === 'NetworkError' || 
         error.message === 'Failed to fetch' ||
         error.code === 'ECONNREFUSED';
}

/**
 * Enhanced error handling with server vs auth error differentiation
 */
export interface EnhancedErrorOptions {
  onAuthError?: () => void;
  onRetry?: () => void;
  silentError?: boolean;
  showToast?: boolean;
  maxRetries?: number;
}

export const isAuthError = (statusCode: number): boolean => {
  return [401, 403].includes(statusCode);
};

export const isServerError = (statusCode: number): boolean => {
  return statusCode >= 500;
};

export const isClientError = (statusCode: number): boolean => {
  return statusCode >= 400 && statusCode < 500 && !isAuthError(statusCode);
};

export const handleEnhancedApiError = (
  error: any,
  endpoint: string,
  options: EnhancedErrorOptions = {}
): BackendError => {
  const {
    onAuthError,
    onRetry,
    silentError = false,
    showToast = true
  } = options;

  const statusCode = error.status || error.statusCode || 500;
  let errorMessage = error.message || 'An unexpected error occurred';
  let shouldRetry = false;

  // Handle authentication errors - logout user
  if (isAuthError(statusCode)) {
    if (!silentError) {
      console.warn(`Authentication error for ${endpoint}: ${statusCode}`);
    }
    
    errorMessage = 'Your session has expired. Please log in again.';
    
    if (showToast) {
      toast.error('Session expired', {
        description: 'Please log in again to continue.'
      });
    }
    
    // Trigger logout
    onAuthError?.();
    
    const backendError = new Error(errorMessage) as BackendError;
    backendError.status = statusCode;
    backendError.detail = { message: errorMessage, code: 'UNAUTHORIZED' };
    return backendError;
  }

  // Handle server errors - show retry option
  if (isServerError(statusCode) || isNetworkError(error)) {
    shouldRetry = true;
    
    if (isNetworkError(error)) {
      errorMessage = 'Unable to reach the server. Please check your connection.';
      if (!silentError) {
        console.debug(`Network connectivity issue for ${endpoint}:`, error);
      }
    } else {
      errorMessage = 'Server temporarily unavailable. Please try again.';
      if (!silentError) {
        console.error(`Server error for ${endpoint}: ${statusCode}`, error);
      }
    }
    
    if (showToast) {
      toast.error(isNetworkError(error) ? 'Connection issue' : 'Server error', {
        description: errorMessage,
        action: onRetry ? {
          label: 'Retry',
          onClick: onRetry
        } : undefined
      });
    }
    
    const backendError = new Error(errorMessage) as BackendError;
    backendError.status = statusCode;
    backendError.detail = { 
      message: errorMessage, 
      code: isNetworkError(error) ? 'NETWORK_ERROR' : 'SERVER_ERROR',
      retryable: true
    };
    return backendError;
  }

  // Handle client errors - show specific message
  if (isClientError(statusCode)) {
    if (!silentError) {
      console.warn(`Client error for ${endpoint}: ${statusCode}`, error);
    }
    
    if (showToast) {
      toast.warning('Request failed', {
        description: errorMessage
      });
    }
    
    const backendError = new Error(errorMessage) as BackendError;
    backendError.status = statusCode;
    backendError.detail = { message: errorMessage, code: 'CLIENT_ERROR' };
    return backendError;
  }

  // Handle unknown errors
  if (!silentError) {
    console.error(`Unknown error for ${endpoint}:`, error);
  }
  
  if (showToast) {
    toast.error('Something went wrong', {
      description: 'An unexpected error occurred. Please try again.',
      action: onRetry ? {
        label: 'Retry',
        onClick: onRetry
      } : undefined
    });
  }
  
  const backendError = new Error(errorMessage) as BackendError;
  backendError.status = statusCode || 500;
  backendError.detail = { 
    message: errorMessage, 
    code: 'UNKNOWN_ERROR',
    retryable: shouldRetry
  };
  return backendError;
};

/**
 * Create retry handler with exponential backoff
 */
export const createRetryHandler = (
  originalFunction: () => Promise<any>,
  maxRetries: number = 3,
  initialDelay: number = 1000
) => {
  let retryCount = 0;
  
  const executeWithRetry = async (): Promise<any> => {
    try {
      return await originalFunction();
    } catch (error) {
      retryCount++;
      
      // Check if error is retryable
      const backendError = error as BackendError;
      const isRetryable = backendError.detail?.retryable || 
                         isServerError(backendError.status || 500) ||
                         isNetworkError(error);
      
      if (retryCount >= maxRetries || !isRetryable) {
        throw error;
      }
      
      // Exponential backoff: 1s, 2s, 4s...
      const delay = initialDelay * Math.pow(2, retryCount - 1);
      await new Promise(resolve => setTimeout(resolve, delay));
      
      return executeWithRetry();
    }
  };
  
  return executeWithRetry;
};