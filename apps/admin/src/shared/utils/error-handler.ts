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
  [key: string]: unknown;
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
  const errorCode = errorDetail.code || errorDetail.error || error.code;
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
      
    // Handle page size validation errors specifically
    case 'Invalid page size':
      displayMessage = 'Page size is too large';
      description = (typeof errorDetail.suggestion === 'string' ? errorDetail.suggestion : null) || 'Try reducing the page size or use pagination to fetch data in smaller chunks.';
      break;
      
    case 'NOT_FOUND':
      displayMessage = (typeof errorDetail.resource === 'string' && errorDetail.resource)
        ? `${errorDetail.resource} not found`
        : baseMessage;
      break;

    case 'CONFLICT':
      displayMessage = (typeof errorDetail.conflict_reason === 'string' ? errorDetail.conflict_reason : null) || baseMessage;
      break;

    case 'RATE_LIMIT':
      displayMessage = 'Too many requests. Please try again later.';
      description = (typeof errorDetail.retry_after === 'number' || typeof errorDetail.retry_after === 'string')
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
  error: unknown,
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
  // Type guard for error object
  const errorObj = error as any;
  
  // If it's already a processed error, use it
  const backendError: BackendError = errorObj.detail 
    ? errorObj 
    : { 
        message: errorObj.message || defaultMessage,
        detail: { message: errorObj.message || defaultMessage }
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
export function isNetworkError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const err = error as { name?: string; message?: string; code?: string };
  return err.name === 'NetworkError' ||
         err.message === 'Failed to fetch' ||
         err.code === 'ECONNREFUSED';
}