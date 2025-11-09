/**
 * ApprovalMatricesIQView Component
 *
 * Approval Chains (DOP - Delegation of Power) configuration view
 * Manages multi-level approval workflows based on proposal amounts
 */

'use client';

import { useState, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  LinearTable,
  type LinearTableColumn,
  AddButton,
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@synteraiq/design-system';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { Edit, Trash2, MoreVertical, DollarSign } from 'lucide-react';
import { useFetchApprovalMatrices } from '@/src/features/capex/approval-matrix/api/useFetchApprovalMatrices';
import { useDeleteApprovalMatrix } from '@/src/features/capex/approval-matrix/api/useDeleteApprovalMatrix';
import { CreateApprovalMatrixDialog } from '@/src/features/capex/approval-matrix/ui/CreateApprovalMatrixDialog/CreateApprovalMatrixDialog';
import { EditApprovalMatrixDialog } from '@/src/features/capex/approval-matrix/ui/EditApprovalMatrixDialog/EditApprovalMatrixDialog';
import type { ApprovalMatrix } from '@/src/features/capex/approval-matrix/model/types';
import { PRIORITY_LEVELS } from '@/src/features/capex/approval-matrix/model/constants';

interface RouteParams {
  slug?: string;
  playbookSlug?: string;
  workspaceSlug?: string;
}

export const ApprovalMatricesIQView = () => {
  const router = useRouter();
  const params = useParams() as RouteParams;
  const slug = params.slug as string;
  const playbookSlug = params.playbookSlug || 'capex';
  const workspaceSlug = params.workspaceSlug;

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [matrixToEdit, setMatrixToEdit] = useState<ApprovalMatrix | null>(null);

  // Fetch matrices with playbook filter
  const { data, isLoading, error } = useFetchApprovalMatrices({
    playbookSlug,
    workspaceSlug,
    is_active: true,
    page: 1,
    page_size: 100,
  });

  const matrices = data?.items || [];
  const deleteMutation = useDeleteApprovalMatrix();

  // Quick actions
  const quickActions = useMemo(() => [
    {
      id: 'create-chain',
      label: 'Add Approval Chain',
      description: 'Define a new approval workflow',
      onClick: () => setIsCreateDialogOpen(true),
    },
    {
      id: 'role-mapping',
      label: 'Manage Business Roles',
      description: 'Assign users to approval roles',
      onClick: () => router.push(`/${slug}/business-roles`),
    },
  ], [slug, router]);

  // Define columns
  const columns: LinearTableColumn<ApprovalMatrix>[] = [
    {
      key: 'name',
      label: 'Chain Name',
      className: 'w-1/5',
      render: (matrix: ApprovalMatrix) => (
        <div className="font-medium text-sm truncate" title={matrix.name}>
          {matrix.name}
        </div>
      ),
    },
    {
      key: 'conditions',
      label: 'Conditions',
      className: 'w-1/5',
      render: (matrix: ApprovalMatrix) => {
        const cond = matrix.conditions;
        const amountMin = cond.amount_min ? `₹${Number(cond.amount_min).toLocaleString()}` : '₹0';
        const amountMax = cond.amount_max ? `₹${Number(cond.amount_max).toLocaleString()}` : '∞';

        return (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <DollarSign className="h-3 w-3 text-emerald-600" />
              <span className="font-mono text-xs">{amountMin} - {amountMax}</span>
            </div>
            {cond.workflow_type === 'cross_utilization' ? (
              <Badge variant="default" className="text-xs bg-purple-100 text-purple-700 hover:bg-purple-100">
                Cross-Utilization
              </Badge>
            ) : cond.is_budgeted !== undefined && (
              <Badge variant="outline" className="text-xs">
                {cond.is_budgeted ? 'Budgeted' : 'Unbudgeted'}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'approval_levels',
      label: 'Approval Flow',
      className: 'w-2/5',
      render: (matrix: ApprovalMatrix) => {
        const levels = matrix.approval_levels || [];
        if (levels.length === 0) return <span className="text-xs text-muted-foreground">No approvers defined</span>;

        const isCrossUtil = matrix.conditions.workflow_type === 'cross_utilization';

        const levelNames = levels
          .sort((a, b) => a.level - b.level)
          .map(l => {
            if (!isCrossUtil || !l.resolver) {
              return l.business_role_code;
            }
            // For cross-util, show role + resolver
            const resolverLabel = l.resolver === 'requesting_department' ? 'Source'
              : l.resolver === 'donor_departments' ? 'Donors'
              : 'Org';
            return `${l.business_role_code} (${resolverLabel})`;
          })
          .join(' → ');

        return (
          <div>
            <div className="text-xs text-muted-foreground mt-0.5 font-mono truncate" title={levelNames}>
              {levelNames}
            </div>
            <Badge variant="outline" className="text-xs mt-1">
              {levels.length} {levels.length === 1 ? 'level' : 'levels'}
            </Badge>
          </div>
        );
      },
    },
    {
      key: 'priority',
      label: 'Priority',
      className: 'w-24',
      render: (matrix: ApprovalMatrix) => {
        const priorityLevel = PRIORITY_LEVELS.find(p => p.value === matrix.priority);
        const label = priorityLevel?.label || matrix.priority.toString();
        return (
          <Badge variant="secondary" className="text-xs">
            {label}
          </Badge>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      className: 'w-24',
      render: (matrix: ApprovalMatrix) => (
        <Badge variant={matrix.is_active ? 'default' : 'secondary'} className="text-xs">
          {matrix.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
  ];

  // Handle delete
  const handleDelete = async (matrix: ApprovalMatrix) => {
    if (confirm(`Delete approval chain "${matrix.name}"? This will affect future proposals.`)) {
      await deleteMutation.mutateAsync({
        playbookSlug,
        workspaceSlug,
        id: matrix.id
      });
    }
  };

  return (
    <PlaybookIQPanelView
      quickActions={quickActions}
      inputPlaceholder="Ask about approval chains, delegation of power, or role mapping..."
    >
      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center h-64">
          <div className="text-sm text-muted-foreground">Loading approval chains...</div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="flex items-center justify-center h-64">
          <div className="text-sm text-destructive">Failed to load approval chains</div>
        </div>
      )}

      {/* Content */}
      {!isLoading && !error && (
        <div className="space-y-4">
        {/* Table */}
        <LinearTable
          data={matrices}
          columns={columns}
          itemName="approval chains"
          headerActions={
            <AddButton onClick={() => setIsCreateDialogOpen(true)}>
              New Chain
            </AddButton>
          }
          renderRowActions={(matrix: ApprovalMatrix) => (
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
                      setMatrixToEdit(matrix);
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
                      handleDelete(matrix);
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
      )}

      {/* Create Dialog */}
      <CreateApprovalMatrixDialog
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
      />

      {/* Edit Dialog */}
      <EditApprovalMatrixDialog
        matrix={matrixToEdit}
        isOpen={!!matrixToEdit}
        onClose={() => setMatrixToEdit(null)}
      />
    </PlaybookIQPanelView>
  );
};

