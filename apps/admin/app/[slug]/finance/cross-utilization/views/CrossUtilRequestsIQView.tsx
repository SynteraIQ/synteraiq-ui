/**
 * CrossUtilRequestsIQView Component
 * 
 * Linear-style list view for cross-utilization requests
 */

'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { LinearTable, type Column } from '@/src/ui/LinearTable/LinearTable';
import { Button } from '@synteraiq/design-system';
import { Plus, DollarSign, ArrowRightLeft } from 'lucide-react';
import { formatCurrency } from '@/src/utils/format';
import { formatDistanceToNow } from 'date-fns';
import { useRequiredSlug } from '@/src/contexts/SlugContext';
import { useFetchCrossUtilRequests } from '@/src/features/finance/cross-utilization/api/useFetchCrossUtilRequests';
import { CrossUtilStatusBadge } from '@/src/features/finance/cross-utilization/ui/CrossUtilStatusBadge/CrossUtilStatusBadge';
import type { CrossUtilizationRequest } from '@/src/features/finance/cross-utilization/model/types';

export const CrossUtilRequestsIQView = () => {
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const [searchQuery, setSearchQuery] = useState('');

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
      id: 'id',
      header: 'Request ID',
      cell: (request) => (
        <div className="font-mono text-xs text-muted-foreground">
          {request.id.substring(0, 8)}...
        </div>
      ),
    },
    {
      id: 'type',
      header: 'Type',
      cell: (request) => (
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
      id: 'requesting',
      header: 'Requesting Entity',
      cell: (request) => (
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            {request.requesting_entity_name || request.requesting_entity_id.substring(0, 8)}
          </span>
        </div>
      ),
    },
    {
      id: 'requested_amount',
      header: 'Requested',
      cell: (request) => (
        <span className="font-semibold">{formatCurrency(request.requested_amount)}</span>
      ),
    },
    {
      id: 'allocated',
      header: 'Allocated',
      cell: (request) => {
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
      id: 'status',
      header: 'Status',
      cell: (request) => <CrossUtilStatusBadge status={request.status} />,
    },
    {
      id: 'created_at',
      header: 'Created',
      cell: (request) => (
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
        <Button className="h-9 text-sm gap-2">
          <Plus className="h-4 w-4" />
          New Request
        </Button>
      </div>

      {/* Table */}
      <LinearTable
        data={filteredRequests}
        columns={columns}
        searchFields={['id', 'requesting_entity_name', 'type', 'status']}
        onRowClick={handleRowClick}
        emptyState={{
          icon: <ArrowRightLeft className="h-12 w-12 text-muted-foreground/50" />,
          title: 'No requests found',
          description: 'Create a new cross-utilization request to get started',
        }}
      />
    </div>
  );
};

