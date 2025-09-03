/**
 * Status-related utility functions
 */

export type SemanticStatus = 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral';
export type BadgeVariant = 'success' | 'destructive' | 'warning' | 'secondary' | 'outline' | 'default';
export type StatusIconType = 'CheckCircle' | 'XCircle' | 'AlertCircle' | 'Clock' | 'FileSpreadsheet';

/**
 * Maps semantic status to Badge component variant
 */
export function getStatusBadgeVariant(semantic: SemanticStatus): BadgeVariant {
  switch (semantic) {
    case 'success':
      return 'success';
    case 'error':
      return 'destructive';
    case 'warning':
      return 'warning';
    case 'processing':
      return 'secondary';
    case 'info':
      return 'secondary';
    case 'neutral':
    default:
      return 'outline';
  }
}

/**
 * Gets the appropriate icon type for a semantic status
 */
export function getStatusIconType(semantic: SemanticStatus): StatusIconType {
  switch (semantic) {
    case 'success':
      return 'CheckCircle';
    case 'error':
      return 'XCircle';
    case 'warning':
      return 'AlertCircle';
    case 'processing':
      return 'Clock';
    case 'info':
      return 'FileSpreadsheet';
    case 'neutral':
    default:
      return 'FileSpreadsheet';
  }
}

/**
 * Gets the appropriate icon color class for a semantic status
 */
export function getStatusIconColor(semantic: SemanticStatus): string {
  switch (semantic) {
    case 'success':
      return 'text-green-600';
    case 'error':
      return 'text-red-600';
    case 'warning':
      return 'text-yellow-600';
    case 'processing':
      return 'text-blue-600';
    case 'info':
      return 'text-blue-600';
    case 'neutral':
    default:
      return 'text-gray-600';
  }
}

/**
 * Gets background and border colors for status containers
 */
export function getStatusContainerClasses(semantic: SemanticStatus): string {
  switch (semantic) {
    case 'success':
      return 'border-green-200 bg-green-50/50 hover:bg-green-50 dark:border-green-800 dark:bg-green-950/20 dark:hover:bg-green-950/40';
    case 'error':
      return 'border-red-200 bg-red-50/50 hover:bg-red-50 dark:border-red-800 dark:bg-red-950/20 dark:hover:bg-red-950/40';
    case 'warning':
      return 'border-yellow-200 bg-yellow-50/50 hover:bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/20 dark:hover:bg-yellow-950/40';
    case 'processing':
    case 'info':
      return 'border-blue-200 bg-blue-50/50 hover:bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20 dark:hover:bg-blue-950/40';
    case 'neutral':
    default:
      return 'hover:bg-muted/50';
  }
}

/**
 * Gets icon container background color for status
 */
export function getStatusIconContainerClasses(semantic: SemanticStatus): string {
  switch (semantic) {
    case 'success':
      return 'bg-green-100 dark:bg-green-900/30';
    case 'error':
      return 'bg-red-100 dark:bg-red-900/30';
    case 'warning':
      return 'bg-yellow-100 dark:bg-yellow-900/30';
    case 'processing':
    case 'info':
      return 'bg-blue-100 dark:bg-blue-900/30';
    case 'neutral':
    default:
      return 'bg-muted';
  }
}

// Legacy approval status functions (keep for backward compatibility)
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