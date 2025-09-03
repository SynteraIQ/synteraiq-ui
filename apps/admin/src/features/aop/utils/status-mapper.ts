/**
 * Temporary utility to map current backend status to semantic status
 * This should be removed once backend provides statusSemantic directly
 */

import type { SemanticStatus } from '@synteraiq/design-system';

export function mapBackendStatusToSemantic(status: string): SemanticStatus {
  switch (status?.toLowerCase()) {
    case 'success':
    case 'active':
      return 'success';
    case 'failed':
      return 'error';
    case 'partial_success':
      return 'warning';
    case 'processing':
      return 'processing';
    default:
      return 'neutral';
  }
}

export function mapBackendStatusToLabel(status: string): string {
  switch (status?.toLowerCase()) {
    case 'success':
    case 'active':
      return 'Success';
    case 'failed':
      return 'Failed';
    case 'partial_success':
      return 'Partial Success';
    case 'processing':
      return 'Processing';
    default:
      return status || 'Unknown';
  }
}