'use client';

import { CrossUtilStatusBadge } from '@/src/features/playbooks/capex/cross-utilization/ui/CrossUtilStatusBadge/CrossUtilStatusBadge';
import { useCrossUtilIQ } from '@/src/features/playbooks/capex/providers/CrossUtilIQContext';
import { useRouter, useParams } from 'next/navigation';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';
import {
  computePercentAllocated,
  formatCrossUtilAmount,
} from '@/src/features/playbooks/capex/cross-utilization/utils/amount-utils';

export function CrossUtilDetailsSidebar() {
  const { selectedRequest } = useCrossUtilIQ();
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string;
  const currencySymbol = useCurrencySymbol();

  if (!selectedRequest) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <p className="text-sm">Select a request to view details</p>
      </div>
    );
  }

  const requestedLabel = formatCrossUtilAmount({
    displayValue: selectedRequest.requested_amount_display_value,
    absValue: selectedRequest.requested_amount,
    unit: selectedRequest.requested_amount_currency_unit,
    currencySymbol,
  });
  const allocatedLabel = formatCrossUtilAmount({
    displayValue: selectedRequest.total_allocated_display_value,
    absValue: selectedRequest.total_allocated,
    unit: selectedRequest.total_allocated_currency_unit ?? selectedRequest.requested_amount_currency_unit,
    currencySymbol,
  });
  const progress = computePercentAllocated(selectedRequest.total_allocated, selectedRequest.requested_amount);

  const handleGoToApprovals = () => {
    // Use path-based routing instead of query params
    router.push(`/${slug}/playbooks/${playbookSlug}/approvals`);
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
            <span className="font-semibold">{requestedLabel}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Allocated:</span>{' '}
            <span className={`font-semibold ${progress > 0 ? 'text-green-600' : 'text-muted-foreground'}`}>
              {allocatedLabel}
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

