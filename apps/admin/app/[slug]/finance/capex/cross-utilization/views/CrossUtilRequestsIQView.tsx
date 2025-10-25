/**
 * CrossUtilRequestsIQView Component
 * 
 * Linear-style list view for cross-utilization requests
 */

'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { LinearTable, type LinearTableColumn as Column, AddButton } from '@synteraiq/design-system';
import { DollarSign, ArrowRightLeft } from 'lucide-react';
import { formatCurrency } from '@/src/utils/format';
import { formatDistanceToNow } from 'date-fns';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchCrossUtilRequests } from '@/src/features/finance/cross-utilization/api/useFetchCrossUtilRequests';
import { CrossUtilStatusBadge } from '@/src/features/finance/cross-utilization/ui/CrossUtilStatusBadge/CrossUtilStatusBadge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, Button } from '@synteraiq/design-system';
import type { CrossUtilizationRequest } from '@/src/features/finance/cross-utilization/model/types';

export const CrossUtilRequestsIQView = () => {
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Fetch requests
  const { data, isLoading, error } = useFetchCrossUtilRequests({
    filters: {
      page: 1,
      page_size: 100,
    },
  });

  const requests = data?.requests || [];

  // Define columns
  const columns: Column<CrossUtilizationRequest>[] = [
    {
      key: 'id',
      label: 'Request ID',
      render: (request: CrossUtilizationRequest) => (
        <div className="font-mono text-xs text-muted-foreground">
          {request.id.substring(0, 8)}...
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (request: CrossUtilizationRequest) => (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
            request.type === 'internal'
              ? 'bg-blue-100 text-blue-700 border-blue-200'
              : 'bg-purple-100 text-purple-700 border-purple-200'
          }`}
        >
          {request.type === 'internal' ? 'Internal' : 'External'}
        </span>
      ),
    },
    {
      key: 'requesting',
      label: 'Requesting Entity',
      render: (request: CrossUtilizationRequest) => (
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            {request.requesting_entity_name || request.requesting_entity_id.substring(0, 8)}
          </span>
        </div>
      ),
    },
    {
      key: 'requested_amount',
      label: 'Requested',
      render: (request: CrossUtilizationRequest) => (
        <span className="font-semibold">{formatCurrency(request.requested_amount)}</span>
      ),
    },
    {
      key: 'allocated',
      label: 'Allocated',
      render: (request: CrossUtilizationRequest) => {
        const percentage = request.requested_amount > 0
          ? (request.total_allocated / request.requested_amount) * 100
          : 0;
        
        return (
          <div className="space-y-1">
            <div className="text-sm">{formatCurrency(request.total_allocated)}</div>
            {percentage > 0 && percentage < 100 && (
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className="bg-purple-600 h-1.5 rounded-full"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (request: CrossUtilizationRequest) => <CrossUtilStatusBadge status={request.status} />,
    },
    {
      key: 'created_at',
      label: 'Created',
      render: (request: CrossUtilizationRequest) => (
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}
        </span>
      ),
    },
  ];

  // Search filter
  const filteredRequests = useMemo(() => {
    if (!searchQuery) return requests;

    const query = searchQuery.toLowerCase();
    return requests.filter(
      (request) =>
        request.id.toLowerCase().includes(query) ||
        request.requesting_entity_name?.toLowerCase().includes(query) ||
        request.triggering_entity_name?.toLowerCase().includes(query) ||
        request.type.toLowerCase().includes(query) ||
        request.status.toLowerCase().includes(query)
    );
  }, [requests, searchQuery]);

  // Row click handler
  const handleRowClick = (request: CrossUtilizationRequest) => {
    router.push(`/${slug}/finance/cross-utilization/${request.id}`);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-muted-foreground">Loading requests...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-destructive">Failed to load requests</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with Create button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Cross-Utilization Requests</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage budget reallocation requests
          </p>
        </div>
        <AddButton onClick={() => setIsCreateDialogOpen(true)}>
          New Request
        </AddButton>
      </div>

      {/* Table */}
      <LinearTable
        data={filteredRequests}
        columns={columns}
        searchFields={['id', 'requesting_entity_name', 'type', 'status']}
        onRowClick={handleRowClick}
      />

      {/* Create Dialog - Coming Soon */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader className="pb-4 border-b">
            <DialogTitle className="text-base font-semibold">Create Cross-Utilization Request</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1.5">
              Coming Soon
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <p className="text-sm text-muted-foreground">
              Cross-Utilization requests are created from Proposal detail pages when budget is insufficient.
            </p>
            <p className="text-sm text-muted-foreground">
              Navigate to a CapEx Proposal → Click "Request Budget Reallocation" to create a new cross-utilization request.
            </p>
          </div>
          <DialogFooter className="pt-4 border-t">
            <Button onClick={() => setIsCreateDialogOpen(false)} className="h-9 text-sm">
              Got it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

