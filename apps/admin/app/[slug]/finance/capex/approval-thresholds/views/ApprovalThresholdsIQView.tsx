/**
 * ApprovalThresholdsIQView Component
 * 
 * Linear-style list view for approval threshold configuration
 */

'use client';

import { useState, useMemo } from 'react';
import { useRouter, usePathname, useParams, useSearchParams } from 'next/navigation';
import { 
  LinearTable, 
  type LinearTableColumn, 
  IQPanelView, 
  PlaybookSubNav, 
  getPlaybookColors,
  AddButton,
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@synteraiq/design-system';
import { Shield, Edit, Trash2, MoreVertical, Info, DollarSign } from 'lucide-react';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchApprovalThresholds } from '@/src/features/approval-thresholds/api/useFetchApprovalThresholds';
import { useDeleteApprovalThreshold } from '@/src/features/approval-thresholds/api/useDeleteApprovalThreshold';
import { CAPEX_SUBMENU_TABS } from '@/src/config/playbook-navigation';
import type { ApprovalThreshold } from '@/src/features/approval-thresholds/model/types';

export const ApprovalThresholdsIQView = () => {
  const { slug } = useRequiredSlug();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [thresholdToEdit, setThresholdToEdit] = useState<ApprovalThreshold | null>(null);

  // For now, use a default workspace - we'll make this dynamic later
  const defaultWorkspaceId = '00000000-0000-0000-0000-000000000000'; // TODO: Get from context

  // Fetch thresholds
  const { data, isLoading, error } = useFetchApprovalThresholds({
    workspace_id: defaultWorkspaceId,
    page: 1,
    page_size: 100,
  });

  const thresholds = data?.items || [];
  const deleteMutation = useDeleteApprovalThreshold();

  // Quick actions
  const quickActions = useMemo(() => [
    {
      id: 'create-threshold',
      label: '➕ Add Approval Threshold',
      description: 'Define a new approval rule',
      onClick: () => setIsCreateDialogOpen(true),
    },
    {
      id: 'explain-thresholds',
      label: '💡 Explain Approval Thresholds',
      description: 'Understand how approval rules work',
      onClick: () => console.log('Explain thresholds'),
    },
    {
      id: 'threshold-best-practices',
      label: '📋 Configuration Best Practices',
      description: 'Learn how to set up effective approval rules',
      onClick: () => console.log('Best practices'),
    },
    {
      id: 'role-mapping',
      label: '👥 Map Business Roles',
      description: 'Assign users to approval roles',
      onClick: () => router.push(`/${slug}/business-roles`),
    },
  ], [slug, router]);

  // Define columns
  const columns: LinearTableColumn<ApprovalThreshold>[] = [
    {
      key: 'range',
      label: 'Amount Range',
      render: (threshold: ApprovalThreshold) => (
        <div className="flex items-center gap-2">
          <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
          <span className="font-mono text-sm">
            {threshold.amount_range_display || 
             `₹${threshold.min_amount.toLocaleString()} - ${
               threshold.max_amount ? `₹${threshold.max_amount.toLocaleString()}` : '∞'
             }`}
          </span>
        </div>
      ),
    },
    {
      key: 'approval',
      label: 'Approval',
      render: (threshold: ApprovalThreshold) => (
        <div>
          <div className="font-medium text-sm">{threshold.approval_title}</div>
          <div className="text-xs text-muted-foreground font-mono mt-0.5">
            Level {threshold.approval_level} • {threshold.approval_role.toUpperCase()}
          </div>
        </div>
      ),
    },
    {
      key: 'rules',
      label: 'Rules',
      render: (threshold: ApprovalThreshold) => (
        <div className="flex gap-1">
          {threshold.auto_approve_below && (
            <Badge variant="outline" className="text-xs">
              Auto &lt; ₹{threshold.auto_approve_below.toLocaleString()}
            </Badge>
          )}
          {threshold.skip_if_budgeted && (
            <Badge variant="outline" className="text-xs text-blue-600">
              Skip if budgeted
            </Badge>
          )}
          {threshold.skip_if_recurring && (
            <Badge variant="outline" className="text-xs text-purple-600">
              Skip recurring
            </Badge>
          )}
          {!threshold.auto_approve_below && !threshold.skip_if_budgeted && !threshold.skip_if_recurring && (
            <span className="text-xs text-muted-foreground italic">No rules</span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (threshold: ApprovalThreshold) => (
        <Badge variant={threshold.is_active ? 'default' : 'secondary'} className="text-xs">
          {threshold.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
  ];

  // Handle delete
  const handleDelete = async (threshold: ApprovalThreshold) => {
    if (confirm(`Delete approval threshold "${threshold.approval_title}"?`)) {
      await deleteMutation.mutateAsync(threshold.id);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-muted-foreground">Loading approval thresholds...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-destructive">Failed to load approval thresholds</div>
      </div>
    );
  }

  return (
    <IQPanelView
      quickActions={quickActions}
      inputPlaceholder="Ask about approval thresholds, configuration, or role mapping..."
    >
      <PlaybookSubNav
        playbook={{
          name: 'AI CapEx Assistant',
          slug: 'capex',
          color: colors.hex
        }}
        tabs={CAPEX_SUBMENU_TABS}
        baseHref={prefix + '/finance/capex'}
        currentPath={pathname}
        queryParams={searchParams}
        onNavigate={(path) => router.push(path)}
      />

      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Approval Thresholds</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Configure amount-based approval rules for CapEx proposals
            </p>
          </div>
          <AddButton onClick={() => setIsCreateDialogOpen(true)}>
            New Threshold
          </AddButton>
        </div>

        {/* Table */}
        <LinearTable
          data={thresholds}
          columns={columns}
          searchFields={['approval_title', 'approval_role', 'description']}
          searchPlaceholder="Search thresholds..."
          itemName="thresholds"
          renderRowActions={(threshold: ApprovalThreshold) => (
            <div className="flex items-center gap-1">
              {/* Edit/Delete in dropdown menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 hover:bg-muted"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      setThresholdToEdit(threshold);
                    }}
                    className="text-xs cursor-pointer"
                  >
                    <Edit className="h-3 w-3 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(threshold);
                    }}
                    className="text-xs cursor-pointer text-destructive"
                  >
                    <Trash2 className="h-3 w-3 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        />
      </div>

      {/* TODO: Create and Edit Dialogs */}
    </IQPanelView>
  );
};

