/**
 * ApprovalChainsIQView Component
 * 
 * Linear-style list view for managing approval chains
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
import { GitBranch, Edit, Trash2, MoreVertical, ChevronRight } from 'lucide-react';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchApprovalChains } from '@/src/features/approval-matrix/api/useFetchApprovalChains';
import { useDeleteApprovalChain } from '@/src/features/approval-matrix/api/useDeleteApprovalChain';
import { CreateChainDialog } from './CreateChainDialog';
import { EditChainDialog } from './EditChainDialog';
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';
import type { ApprovalChain } from '@/src/features/approval-matrix/model/types';

export const ApprovalChainsIQView = () => {
  const { slug } = useRequiredSlug();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [chainToEdit, setChainToEdit] = useState<ApprovalChain | null>(null);

  // Fetch chains
  const { data, isLoading, error } = useFetchApprovalChains();
  const chains = data?.items || [];
  const deleteMutation = useDeleteApprovalChain();

  // Quick actions
  const quickActions = useMemo(() => [
    {
      id: 'create-chain',
      label: '➕ Add Approval Chain',
      description: 'Define a new reusable approval sequence',
      onClick: () => setIsCreateDialogOpen(true),
    },
    {
      id: 'explain-chains',
      label: '💡 Explain Approval Chains',
      description: 'Understand how chains work',
      onClick: () => console.log('Explain chains'),
    },
    {
      id: 'chain-best-practices',
      label: '📋 Chain Design Best Practices',
      description: 'Learn how to design effective approval chains',
      onClick: () => console.log('Best practices'),
    },
    {
      id: 'view-thresholds',
      label: '🎯 View Approval Thresholds',
      description: 'See how chains are used in matrices',
      onClick: () => router.push(`${prefix}/finance/capex/approval-thresholds${searchParams.toString() ? `?${searchParams.toString()}` : ''}`),
    },
  ], [slug, router, prefix, searchParams]);

  // Define columns
  const columns: LinearTableColumn<ApprovalChain>[] = [
    {
      key: 'name',
      label: 'Chain Name',
      render: (chain: ApprovalChain) => (
        <div>
          <div className="font-medium text-sm">{chain.name}</div>
          {chain.description && (
            <div className="text-xs text-muted-foreground mt-0.5">{chain.description}</div>
          )}
        </div>
      ),
    },
    {
      key: 'roles',
      label: 'Roles',
      render: (chain: ApprovalChain) => {
        if (!chain.levels || chain.levels.length === 0) {
          return <span className="text-xs text-muted-foreground">No roles</span>;
        }
        
        const roles = chain.levels
          .sort((a, b) => a.level_order - b.level_order)
          .map(l => l.business_role?.code || 'Unknown')
          .join(' → ');
        
        return (
          <div className="flex items-center gap-2">
            <GitBranch className="h-3 w-3 text-blue-600" />
            <span className="font-mono text-xs">{roles}</span>
            <Badge variant="outline" className="text-xs">
              {chain.levels.length} {chain.levels.length === 1 ? 'level' : 'levels'}
            </Badge>
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (chain: ApprovalChain) => (
        <Badge variant={chain.is_active ? 'default' : 'secondary'} className="text-xs">
          {chain.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
  ];

  // Handle delete
  const handleDelete = async (chain: ApprovalChain) => {
    if (confirm(`Delete approval chain "${chain.name}"?\n\nThis will fail if the chain is used by any active matrices.`)) {
      await deleteMutation.mutateAsync(chain.id);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-muted-foreground">Loading approval chains...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-destructive">Failed to load approval chains</div>
      </div>
    );
  }

  return (
    <IQPanelView
      quickActions={quickActions}
      inputPlaceholder="Ask about approval chains, flow design, or role sequences..."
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
            <h2 className="text-base font-semibold">Approval Chains</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Define reusable approval sequences for your organization
            </p>
          </div>
          <AddButton onClick={() => setIsCreateDialogOpen(true)}>
            New Chain
          </AddButton>
        </div>

        {/* Table */}
        <LinearTable
          data={chains}
          columns={columns}
          searchFields={['name', 'description']}
          searchPlaceholder="Search chains..."
          itemName="chains"
          renderRowActions={(chain: ApprovalChain) => (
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
                      setChainToEdit(chain);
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
                      handleDelete(chain);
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
      <CreateChainDialog
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
      />

      {/* Edit Dialog */}
      <EditChainDialog
        chain={chainToEdit}
        isOpen={!!chainToEdit}
        onClose={() => setChainToEdit(null)}
      />
    </IQPanelView>
  );
};

