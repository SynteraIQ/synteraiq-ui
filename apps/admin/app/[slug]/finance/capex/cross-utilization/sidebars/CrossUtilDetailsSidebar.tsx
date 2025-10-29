'use client';

import { CrossUtilStatusBadge } from '@/src/features/finance/cross-utilization/ui/CrossUtilStatusBadge/CrossUtilStatusBadge';
import { useCrossUtilIQ } from '@/src/providers/CrossUtilIQContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';

export function CrossUtilDetailsSidebar() {
  const { selectedRequest } = useCrossUtilIQ();
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const searchParams = useSearchParams();

  if (!selectedRequest) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <p className="text-sm">Select a request to view details</p>
      </div>
    );
  }

  const requestedAmt = parseFloat(selectedRequest.requested_amount?.toString() || '0');
  const allocatedAmt = parseFloat(selectedRequest.total_allocated?.toString() || '0');
  const progress = requestedAmt > 0 ? (allocatedAmt / requestedAmt) * 100 : 0;

  const handleGoToApprovals = () => {
    const playbookId = searchParams?.get('playbook_id');
    const playbookVersion = searchParams?.get('playbook_version');
    const params = new URLSearchParams();
    if (playbookId) {
      params.set('playbook_id', playbookId);
      if (playbookVersion) {
        params.set('playbook_version', playbookVersion);
      }
    }
    router.push(`/${slug}/finance/capex/approvals${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="p-4 space-y-4">
      <div>
        <h3 className="text-sm font-semibold mb-3">Request Details</h3>
        <div className="space-y-2 text-sm">
          <div>
            <span className="text-muted-foreground">From:</span>{' '}
            <span className="font-medium">{selectedRequest.requesting_entity_name || 'Unknown'}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Type:</span>{' '}
            <span className="font-medium capitalize">{selectedRequest.type}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Status:</span>
            <CrossUtilStatusBadge status={selectedRequest.status} />
          </div>
          <div>
            <span className="text-muted-foreground">Requested:</span>{' '}
            <span className="font-semibold">{requestedAmt.toFixed(1)} L</span>
          </div>
          <div>
            <span className="text-muted-foreground">Allocated:</span>{' '}
            <span className={`font-semibold ${allocatedAmt > 0 ? 'text-green-600' : 'text-muted-foreground'}`}>
              {allocatedAmt.toFixed(1)} L
            </span>
          </div>
          <div className="pt-2">
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full ${progress >= 100 ? 'bg-green-600' : 'bg-orange-600'}`}
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
            <div className="text-xs text-muted-foreground mt-1">{progress.toFixed(0)}% allocated</div>
          </div>
        </div>
      </div>

      {selectedRequest.justification && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Justification</h3>
          <p className="text-sm text-muted-foreground">{selectedRequest.justification}</p>
        </div>
      )}

      <div className="pt-3 border-t">
        <button
          onClick={handleGoToApprovals}
          className="w-full text-sm text-blue-600 hover:text-blue-700 hover:underline"
        >
          → Go to Approvals to take action
        </button>
      </div>
    </div>
  );
}

