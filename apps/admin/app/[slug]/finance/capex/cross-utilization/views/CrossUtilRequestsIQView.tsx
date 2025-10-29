/**
 * CrossUtilRequestsIQView Component
 * 
 * Linear-style list view for cross-utilization requests
 */

'use client';

import { useState, useMemo } from 'react';
import { useRouter, usePathname, useParams, useSearchParams } from 'next/navigation';
import { LinearTable, type LinearTableColumn as Column, IQPanelView, PlaybookSubNavWithDropdown, getPlaybookColors, useIqPanel } from '@synteraiq/design-system';
import { DollarSign } from 'lucide-react';
import { formatCurrency } from '@/src/utils/format';
import { formatDistanceToNow } from 'date-fns';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchCrossUtilRequests } from '@/src/features/finance/cross-utilization/api/useFetchCrossUtilRequests';
import { CrossUtilStatusBadge } from '@/src/features/finance/cross-utilization/ui/CrossUtilStatusBadge/CrossUtilStatusBadge';
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';
import type { CrossUtilizationRequest } from '@/src/features/finance/cross-utilization/model/types';
import { usePlaybooks } from '@/src/hooks/usePlaybooks';
import { useCrossUtilIQ } from '@/src/providers/CrossUtilIQContext';
import { CrossUtilDetailsSidebar } from '../sidebars/CrossUtilDetailsSidebar';

export const CrossUtilRequestsIQView = () => {
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');
  const { setIsSidebarOpen } = useIqPanel();
  const { selectedRequest, setSelectedRequest } = useCrossUtilIQ();
  
  const [searchQuery, setSearchQuery] = useState('');

  // Get playbook_id from URL or playbooks API
  const playbookIdFromUrl = searchParams?.get('playbook_id');
  const { playbooks } = usePlaybooks();
  
  // Get CapEx playbook ID (either from URL or from playbooks list)
  const playbookId = useMemo(() => {
    if (playbookIdFromUrl) return playbookIdFromUrl;
    
    // Find CapEx playbook
    const capexPlaybook = playbooks.find((p: any) => 
      p.code === 'capex-iq' || 
      p.route_base === 'finance/capex'
    );
    return capexPlaybook?.id;
  }, [playbookIdFromUrl, playbooks]);

  // Fetch requests with playbook filter
  const { data, isLoading, error } = useFetchCrossUtilRequests({
    filters: {
      page: 1,
      page_size: 100,
      playbook_id: playbookId,
    },
  });

  const requests = data?.requests || [];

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
      (request: CrossUtilizationRequest) =>
        request.id.toLowerCase().includes(query) ||
        request.requesting_entity_name?.toLowerCase().includes(query) ||
        request.triggering_entity_name?.toLowerCase().includes(query) ||
        request.type.toLowerCase().includes(query) ||
        request.status.toLowerCase().includes(query)
    );
  }, [requests, searchQuery]);

  // Row click handler - show in sidebar instead of navigating
  const handleRowClick = (request: CrossUtilizationRequest) => {
    console.log('🔍 Row clicked:', request.id);
    setSelectedRequest(request);
    setIsSidebarOpen(true); // Ensure sidebar opens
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

  const sidebarTabs = [
    { id: 'details', label: 'Details', component: <CrossUtilDetailsSidebar /> },
  ];

  return (
    <IQPanelView
      quickActions={quickActions}
      inputPlaceholder="Ask about budget reallocation, cross-utilization process, or approval workflows..."
      isSidebarOpenByDefault={true}
      sidebarTabs={sidebarTabs}
    >
      <PlaybookSubNavWithDropdown
        playbook={{
          name: 'AI CapEx Assistant',
          slug: 'capex',
          color: colors.hex
        }}
        tabs={CAPEX_SUBMENU_TABS_V2}
        baseHref={prefix + '/finance/capex'}
        currentPath={pathname}
        queryParams={searchParams}
        onNavigate={(path) => router.push(path)}
      />
      
      <div className="px-6 py-4">
        <LinearTable
          data={filteredRequests}
          columns={columns}
          searchFields={['id', 'requesting_entity_name', 'type', 'status']}
          searchPlaceholder="Search cross-utilization requests..."
          itemName="cross-utilization requests"
          onRowClick={handleRowClick}
          selectedItem={selectedRequest}
          getItemId={(req) => req.id}
        />
      </div>
    </IQPanelView>
  );
};

