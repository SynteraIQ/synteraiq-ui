/**
 * CrossUtilRequestsIQView Component
 * 
 * Linear-style list view for cross-utilization requests
 */

'use client';

import { useState, useCallback, useMemo } from 'react';
import { LinearTable, type LinearTableColumn as Column, useIqPanel } from '@synteraiq/design-system';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { DollarSign } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useFetchCrossUtilRequests } from '@/src/features/playbooks/capex/cross-utilization/api/useFetchCrossUtilRequests';
import { CrossUtilStatusBadge } from '@/src/features/playbooks/capex/cross-utilization/ui/CrossUtilStatusBadge/CrossUtilStatusBadge';
import type { CrossUtilizationRequest } from '@/src/features/playbooks/capex/cross-utilization/model/types';
import { useCrossUtilIQ } from '@/src/features/playbooks/capex/providers/CrossUtilIQContext';
import { CrossUtilDetailsSidebar } from '../sidebars/CrossUtilDetailsSidebar';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';
import {
  computePercentAllocated,
  formatCrossUtilAmount,
} from '@/src/features/playbooks/capex/cross-utilization/utils/amount-utils';

export const CrossUtilRequestsIQView = () => {
  const { playbook } = usePlaybookFromRoute();
  const { setIsSidebarOpen } = useIqPanel();
  const { selectedRequest, setSelectedRequest } = useCrossUtilIQ();
  const currencySymbol = useCurrencySymbol();

  // Pagination and search state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [searchQuery, setSearchQuery] = useState('');

  // Handle page change
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  // Handle page size change
  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  }, []);

  // Fetch requests with playbook filter, pagination, and search
  const { data, isLoading, error } = useFetchCrossUtilRequests({
    filters: {
      page: currentPage,
      page_size: pageSize,
      search: searchQuery || undefined,
      playbook_id: playbook?.id,
    },
  });

  const requests = data?.requests || [];
  const pagination = data ? {
    total: data.total,
    page: data.page,
    page_size: data.page_size,
    total_pages: data.total_pages
  } : undefined;

  // Quick actions for Cross-Utilization
  const quickActions = [
    {
      id: 'explain-cross-util',
      label: '💡 Explain Cross-Utilization',
      description: 'Understand how budget reallocation works',
      onClick: () => console.log('Explain Cross-Utilization'),
    },
    {
      id: 'budget-reallocation-guide',
      label: '📊 Budget Reallocation Guide',
      description: 'Learn the process and requirements',
      onClick: () => console.log('Budget Reallocation Guide'),
    },
    {
      id: 'approval-workflow',
      label: '✓ Approval Workflow',
      description: 'View approval steps and timelines',
      onClick: () => console.log('Approval Workflow'),
    },
    {
      id: 'internal-vs-external',
      label: '🔄 Internal vs External Requests',
      description: 'Understand the difference and when to use each',
      onClick: () => console.log('Internal vs External'),
    },
  ];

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
        <span className="font-semibold">
          {formatCrossUtilAmount({
            displayValue: request.requested_amount_display_value,
            absValue: request.requested_amount,
            unit: request.requested_amount_currency_unit,
            currencySymbol,
          })}
        </span>
      ),
    },
    {
      key: 'allocated',
      label: 'Allocated',
      render: (request: CrossUtilizationRequest) => {
        const percentage = computePercentAllocated(request.total_allocated, request.requested_amount);
        
        return (
          <div className="space-y-1">
            <div className="text-sm">
              {formatCrossUtilAmount({
                displayValue: request.total_allocated_display_value,
                absValue: request.total_allocated,
                unit: request.total_allocated_currency_unit ?? request.requested_amount_currency_unit,
                currencySymbol,
              })}
            </div>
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

  // Row click handler - show in sidebar instead of navigating
  const handleRowClick = (request: CrossUtilizationRequest) => {
    console.log('🔍 Row clicked:', request.id);
    setSelectedRequest(request);
    setIsSidebarOpen(true);
  };

  // Memoize sidebarTabs to prevent infinite re-renders
  // IQPanelView's useEffect depends on sidebarTabs, so creating new array on every render causes loops
  const sidebarTabs = useMemo(() => [
    { id: 'details', label: 'Details', component: <CrossUtilDetailsSidebar /> },
  ], []);

  return (
    <PlaybookIQPanelView
      quickActions={quickActions}
      inputPlaceholder="Ask about budget reallocation, cross-utilization process, or approval workflows..."
      isSidebarOpenByDefault={true}
      sidebarTabs={sidebarTabs}
    >
      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center h-64">
          <div className="text-sm text-muted-foreground">Loading requests...</div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="flex items-center justify-center h-64">
          <div className="text-sm text-destructive">Failed to load requests</div>
        </div>
      )}

      {/* Content */}
      {!isLoading && !error && (
        <div className="px-6 py-4">
          <LinearTable
            data={requests}
            columns={columns}
            itemName="cross-utilization requests"
            // Built-in search (server-side)
            searchValue={searchQuery}
            onSearchChange={(value) => {
              setSearchQuery(value);
              setCurrentPage(1);
            }}
            searchPlaceholder="Search cross-utilization requests..."
            // Built-in pagination
            pagination={pagination ? {
              currentPage,
              totalPages: pagination.total_pages,
              pageSize,
              totalCount: pagination.total,
              onPageChange: handlePageChange,
              onPageSizeChange: handlePageSizeChange,
            } : undefined}
            onRowClick={handleRowClick}
            selectedItem={selectedRequest}
            getItemId={(req) => req.id}
          />
        </div>
      )}
    </PlaybookIQPanelView>
  );
};

