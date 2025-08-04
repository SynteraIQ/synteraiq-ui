/**
 * Status-related utility functions
 */

/**
 * Gets the appropriate color class for an approval status
 * 
 * @param status - The approval status
 * @returns Tailwind color class for the status
 * 
 * @example
 * ```ts
 * getApprovalStatusColor('approved') // 'bg-green-500'
 * getApprovalStatusColor('pending') // 'bg-orange-500'
 * getApprovalStatusColor('rejected') // 'bg-red-500'
 * ```
 */
export function getApprovalStatusColor(status: string): string {
  switch (status) {
    case 'approved':
      return 'bg-green-500';
    case 'pending':
      return 'bg-orange-500';
    case 'rejected':
      return 'bg-red-500';
    default:
      return 'bg-gray-500';
  }
}

/**
 * Gets the appropriate text color class for an approval status
 * 
 * @param status - The approval status
 * @returns Tailwind text color class for the status
 */
export function getApprovalStatusTextColor(status: string): string {
  switch (status) {
    case 'approved':
      return 'text-green-600';
    case 'pending':
      return 'text-orange-600';
    case 'rejected':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
}

/**
 * Gets the appropriate badge variant for an approval status
 * 
 * @param status - The approval status
 * @returns Badge variant name
 */
export function getApprovalStatusBadgeVariant(status: string): 'success' | 'warning' | 'error' | 'default' {
  switch (status) {
    case 'approved':
      return 'success';
    case 'pending':
      return 'warning';
    case 'rejected':
      return 'error';
    default:
      return 'default';
  }
}