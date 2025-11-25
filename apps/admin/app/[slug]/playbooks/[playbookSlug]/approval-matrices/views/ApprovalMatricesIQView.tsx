/**
 * ApprovalMatricesIQView Component
 *
 * Approval Chains (DOP - Delegation of Power) configuration view
 * Manages multi-level approval workflows based on proposal amounts
 */

'use client';

import { useState, useMemo, useCallback } from 'react';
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
import { toast } from 'sonner';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { Edit, Trash2, MoreVertical } from 'lucide-react';
import { useFetchApprovalMatrices } from '@/src/features/playbooks/capex/approval-matrix/api/useFetchApprovalMatrices';
import { useDeleteApprovalMatrix } from '@/src/features/playbooks/capex/approval-matrix/api/useDeleteApprovalMatrix';
import { CreateApprovalMatrixDialog } from '@/src/features/playbooks/capex/approval-matrix/ui/CreateApprovalMatrixDialog/CreateApprovalMatrixDialog';
import { EditApprovalMatrixDialog } from '@/src/features/playbooks/capex/approval-matrix/ui/EditApprovalMatrixDialog/EditApprovalMatrixDialog';
import type { ApprovalMatrix } from '@/src/features/playbooks/capex/approval-matrix/model/types';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { useCurrencyUnit } from '@/src/features/platform/account/hooks/useAccountSettings';

interface RouteParams {
  slug?: string;
  playbookSlug?: string;
  workspaceSlug?: string;
}

export const ApprovalMatricesIQViewComponent = () => {
  // Permission checks
  const { hasPermissions } = usePermissions();
  const canCreate = hasPermissions('capex.approval_matrix.create');
  const canUpdate = hasPermissions('capex.approval_matrix.update');
  const canDelete = hasPermissions('capex.approval_matrix.delete');
  const canManageBusinessRoles = hasPermissions('core.business_role.create');
  const router = useRouter();
  const params = useParams() as RouteParams;
  const slug = params.slug as string;
  const playbookSlug = params.playbookSlug || 'capex';
  const workspaceSlug = params.workspaceSlug;

  // Get currency unit setting
  const currencyUnit = useCurrencyUnit();

  // Get the suffix for the currency unit
  const getCurrencyUnitSuffix = () => {
    if (currencyUnit === 'lakhs') return 'L';
    if (currencyUnit === 'crores') return 'Cr';
    if (currencyUnit === 'millions') return 'M';
    return ''; // absolute - no suffix
  };

  // Format amount with currency unit suffix (amounts are stored in the configured unit)
  const formatAmountWithUnit = (amount: number) => {
    const suffix = getCurrencyUnitSuffix();
    if (suffix) {
      return `${amount.toFixed(2)} ${suffix}`;
    }
    // For absolute, show with commas
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [matrixToEdit, setMatrixToEdit] = useState<ApprovalMatrix | null>(null);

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

  // Fetch matrices with playbook filter, pagination, and search
  const { data, isLoading, error } = useFetchApprovalMatrices({
    playbookSlug,
    workspaceSlug,
    is_active: true,
    search: searchQuery || undefined,
    page: currentPage,
    page_size: pageSize,
  });

  const matrices = data?.items || [];
  const pagination = data ? {
    total: data.total,
    page: data.page,
    page_size: data.page_size,
    total_pages: data.total_pages
  } : undefined;
  const deleteMutation = useDeleteApprovalMatrix();

  // Quick actions
  const quickActions = useMemo(() => {
    const actions = [];

    // Only show create action if user has permission
    if (canCreate) {
      actions.push({
        id: 'create-chain',
        label: 'Add Approval Chain',
        description: 'Define a new approval workflow',
        onClick: () => setIsCreateDialogOpen(true),
      });
    }

    // Only show business roles action if user has permission
    if (canManageBusinessRoles) {
      actions.push({
        id: 'role-mapping',
        label: 'Manage Business Roles',
        description: 'Assign users to approval roles',
        onClick: () => router.push(`/${slug}/business-roles`),
      });
    }

    return actions;
  }, [slug, router, canCreate, canManageBusinessRoles]);

  // Define columns
  const columns: LinearTableColumn<ApprovalMatrix>[] = [
    {
      key: 'name',
      label: 'Chain Name',
      render: (matrix: ApprovalMatrix) => (
        <div className="min-w-0">
          <p className="font-medium text-sm truncate">{matrix.name}</p>
        </div>
      ),
    },
    {
      key: 'conditions',
      label: 'Conditions',
      render: (matrix: ApprovalMatrix) => {
        const cond = matrix.conditions;
        const amountMin = cond.amount_min ? formatAmountWithUnit(Number(cond.amount_min)) : `0 ${getCurrencyUnitSuffix()}`.trim();
        const amountMax = cond.amount_max ? formatAmountWithUnit(Number(cond.amount_max)) : '∞';
        const category =
          (cond.category as 'budgeted' | 'unbudgeted' | undefined) ??
          (cond.is_budgeted !== undefined ? (cond.is_budgeted ? 'budgeted' : 'unbudgeted') : undefined);
        const requiresCrossUtil = Boolean(cond.requires_cross_util);

        return (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs text-muted-foreground">{amountMin} - {amountMax}</span>
            </div>
            {category && (
              <Badge variant="outline" className="text-xs">
                {category === 'budgeted' ? 'Budgeted' : 'Unbudgeted'}
              </Badge>
            )}
            {category === 'budgeted' && requiresCrossUtil && (
              <Badge variant="default" className="text-xs bg-purple-100 text-purple-700 hover:bg-purple-100">
                Cross-Utilization
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'approval_levels',
      label: 'Approval Flow',
      render: (matrix: ApprovalMatrix) => {
        const levels = matrix.approval_levels || [];
        if (levels.length === 0) return <span className="text-xs text-muted-foreground">No approvers defined</span>;

        const isCrossUtil = Boolean(matrix.conditions.requires_cross_util);

        const levelNames = levels
          .sort((a, b) => a.level - b.level)
          .map(l => {
            if (!isCrossUtil || !l.resolver) {
              return l.business_role_code;
            }
            // For cross-util, show role + resolver
            const resolverLabel = l.resolver === 'role' ? ''
              : l.resolver === 'source' ? ' (Source)'
              : l.resolver === 'donors' ? ' (Donors)'
              : ' (Strategic)';
            return `${l.business_role_code}${resolverLabel}`;
          })
          .join(' → ');

        return (
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground font-mono truncate">{levelNames}</p>
            <Badge variant="outline" className="text-xs mt-1">
              {levels.length} {levels.length === 1 ? 'level' : 'levels'}
            </Badge>
          </div>
        );
      },
    },
  ];

  // Handle delete
  const handleDelete = async (matrix: ApprovalMatrix) => {
    if (confirm(`Delete approval chain "${matrix.name}"? This will affect future proposals.`)) {
      // Only pass workspace slug when the matrix itself is scoped to a workspace.
      // Account-level matrices must omit the slug so the API deletes them from the global scope.
      const scopedWorkspaceSlug = matrix.workspace_id ? workspaceSlug : undefined;

      if (matrix.workspace_id && !scopedWorkspaceSlug) {
        toast.error('Workspace slug missing for scoped approval matrix.');
        return;
      }

      await deleteMutation.mutateAsync({
        playbookSlug,
        workspaceSlug: scopedWorkspaceSlug,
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
          // Built-in search
          searchValue={searchQuery}
          onSearchChange={(value) => {
            setSearchQuery(value);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search by name..."
          // Built-in pagination
          pagination={pagination ? {
            currentPage,
            totalPages: pagination.total_pages,
            pageSize,
            totalCount: pagination.total,
            onPageChange: handlePageChange,
            onPageSizeChange: handlePageSizeChange,
          } : undefined}
          headerActions={
            canCreate ? (
              <AddButton onClick={() => setIsCreateDialogOpen(true)}>
                New Chain
              </AddButton>
            ) : undefined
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
                  {canUpdate && (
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
                  )}
                  {canUpdate && canDelete && <DropdownMenuSeparator />}
                  {canDelete && (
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
                  )}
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

// No permission protection on the view itself - READ is public to all authenticated users
// Only CREATE/UPDATE/DELETE actions require permissions (checked within the component)
export const ApprovalMatricesIQView = ApprovalMatricesIQViewComponent;

