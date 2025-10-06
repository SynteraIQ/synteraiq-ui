/**
 * Generic utility to extract user-friendly error messages from various error response formats
 * @param error - The error object from an API response or exception
 * @param defaultErrorMessage - Fallback message if no specific error message can be extracted
 * @returns A user-friendly error message string
 */
export const getErrorMessage = (
  error: any,
  defaultErrorMessage: string = 'An unexpected error occurred. Please try again.'
): string => {
  let errorMessage = defaultErrorMessage;

  if (!error) {
    return defaultErrorMessage;
  }

  // Handle Error instances (including custom error classes like NetworkError)
  if (error instanceof Error && error.message) {
    console.log(JSON.stringify(error), 'hello')
    return error.message;
  }

  if (typeof error === 'string') {
    errorMessage = error;
  } else if (error?.message && typeof error.message === 'string') {
    errorMessage = error.message;
  } else if (error?.detail && typeof error.detail === 'string') {
    errorMessage = error.detail;
  } else if (error?.detail && typeof error?.detail === 'object' && error?.detail?.message) {
    errorMessage = error.detail.message;
  }

  return errorMessage;
};