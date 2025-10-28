/**
 * ApprovalMatricesIQView Component
 * 
 * Linear-style list view for approval matrix configuration
 */

'use client';

import { useState, useMemo } from 'react';
import { useRouter, usePathname, useParams, useSearchParams } from 'next/navigation';
import { 
  LinearTable, 
  type LinearTableColumn, 
  IQPanelView, 
  PlaybookSubNavWithDropdown, 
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
import { useRequiredPlaybookContext } from '@/src/hooks/usePlaybookContext';
import { useFetchApprovalMatrices } from '@/src/features/approval-matrix/api/useFetchApprovalMatrices';
import { useDeleteApprovalMatrix } from '@/src/features/approval-matrix/api/useDeleteApprovalMatrix';
import { CreateApprovalMatrixDialog } from '@/src/features/approval-matrix/ui/CreateApprovalMatrixDialog/CreateApprovalMatrixDialog';
import { EditApprovalMatrixDialog } from '@/src/features/approval-matrix/ui/EditApprovalMatrixDialog/EditApprovalMatrixDialog';
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';
import { PlaybookRequiredError } from '@/src/components/PlaybookRequired';
import type { ApprovalMatrix } from '@/src/features/approval-matrix/model/types';

export const ApprovalMatricesIQView = () => {
  const { slug } = useRequiredSlug();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');
  
  // Require playbook context - throws error if not present
  let playbookId: string | null = null;
  try {
    const context = useRequiredPlaybookContext();
    playbookId = context.playbookId;
  } catch (error) {
    // Show user-friendly error when playbook is not selected
    return (
      <PlaybookRequiredError
        entityName="Approval Matrices"
        tabs={CAPEX_SUBMENU_TABS_V2}
        pathname={pathname}
        searchParams={searchParams}
        prefix={prefix}
      />
    );
  }

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [matrixToEdit, setMatrixToEdit] = useState<ApprovalMatrix | null>(null);

  // Fetch matrices with playbook filter
  const { data, isLoading, error } = useFetchApprovalMatrices({
    playbook_id: playbookId,
    is_active: true,
    page: 1,
    page_size: 100,
  });

  const matrices = data?.items || [];
  const deleteMutation = useDeleteApprovalMatrix();

  // Quick actions
  const quickActions = useMemo(() => [
    {
      id: 'create-matrix',
      label: '➕ Add Approval Matrix',
      description: 'Define a new approval rule',
      onClick: () => setIsCreateDialogOpen(true),
    },
    {
      id: 'explain-matrices',
      label: '💡 Explain Approval Matrices',
      description: 'Understand how approval rules work',
      onClick: () => console.log('Explain matrices'),
    },
    {
      id: 'matrix-best-practices',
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
  const columns: LinearTableColumn<ApprovalMatrix>[] = [
    {
      key: 'name',
      label: 'Matrix Name',
      render: (matrix: ApprovalMatrix) => (
        <div>
          <div className="font-medium text-sm">{matrix.name}</div>
          {matrix.description && (
            <div className="text-xs text-muted-foreground mt-0.5">{matrix.description}</div>
          )}
        </div>
      ),
    },
    {
      key: 'conditions',
      label: 'Conditions',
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
            {cond.is_budgeted !== undefined && (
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
      label: 'Approval Sequence',
      render: (matrix: ApprovalMatrix) => {
        const levels = matrix.approval_levels || [];
        if (levels.length === 0) return <span className="text-xs text-muted-foreground">No levels</span>;
        
        const levelNames = levels
          .sort((a, b) => a.level - b.level)
          .map(l => l.business_role_code)
          .join(' → ');
        
        return (
          <div>
            <div className="text-xs text-muted-foreground mt-0.5 font-mono">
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
      render: (matrix: ApprovalMatrix) => (
        <Badge variant="secondary" className="text-xs font-mono">
          {matrix.priority}
        </Badge>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (matrix: ApprovalMatrix) => (
        <Badge variant={matrix.is_active ? 'default' : 'secondary'} className="text-xs">
          {matrix.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
  ];

  // Handle delete
  const handleDelete = async (matrix: ApprovalMatrix) => {
    if (confirm(`Delete approval matrix "${matrix.name}"?`)) {
      await deleteMutation.mutateAsync(matrix.id);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-muted-foreground">Loading approval matrices...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-destructive">Failed to load approval matrices</div>
      </div>
    );
  }

  return (
    <IQPanelView
      quickActions={quickActions}
      inputPlaceholder="Ask about approval matrices, configuration, or role mapping..."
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

      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Approval Matrices</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Configure amount-based approval rules for CapEx proposals
            </p>
          </div>
          <AddButton onClick={() => setIsCreateDialogOpen(true)}>
            New Matrix
          </AddButton>
        </div>

        {/* Table */}
        <LinearTable
          data={matrices}
          columns={columns}
          searchFields={['name', 'description']}
          searchPlaceholder="Search matrices..."
          itemName="matrices"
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
    </IQPanelView>
  );
};

