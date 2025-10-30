/**
 * LinkedProposalsList Component
 * 
 * Shows all proposals linked to an AOP project
 * Includes: Primary proposals, Cross-util donors, Cross-util receivers
 */

import { Badge, Button, LinearTable, type LinearTableColumn, linearTokens } from '@synteraiq/design-system';
import { ExternalLink, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';

interface LinkedProposal {
  proposal_id: string;
  proposal_no: string;
  name: string;
  amount: number;
  status: string;
  link_type: 'primary' | 'cross_util_donor' | 'cross_util_receiver';
  created_at?: string;
}

interface LinkedProposalsListProps {
  proposals: LinkedProposal[];
  isLoading?: boolean;
}

export const LinkedProposalsList = ({ proposals, isLoading }: LinkedProposalsListProps) => {
  const router = useRouter();
  const { slug } = useRequiredSlug();

  const handleProposalClick = (proposal: LinkedProposal) => {
    router.push(`/${slug}/finance/capex/proposals?proposalId=${proposal.proposal_id}`);
  };

  const getLinkTypeBadge = (linkType: string) => {
    switch (linkType) {
      case 'primary':
        return (
          <Badge variant="default" className="bg-blue-100 text-blue-700 border-blue-200">
            Primary
          </Badge>
        );
      case 'cross_util_donor':
        return (
          <Badge variant="default" className="bg-orange-100 text-orange-700 border-orange-200">
            Donor
          </Badge>
        );
      case 'cross_util_receiver':
        return (
          <Badge variant="default" className="bg-green-100 text-green-700 border-green-200">
            Receiver
          </Badge>
        );
      default:
        return <Badge variant="outline">{linkType}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { variant: any; className: string }> = {
      approved: { variant: 'default', className: 'bg-green-100 text-green-700 border-green-200' },
      pending_approval: { variant: 'default', className: 'bg-blue-100 text-blue-700 border-blue-200' },
      draft: { variant: 'outline', className: 'text-gray-600' },
      rejected: { variant: 'default', className: 'bg-red-100 text-red-700 border-red-200' },
    };

    const config = statusMap[status] || { variant: 'outline', className: '' };
    
    return (
      <Badge variant={config.variant} className={config.className}>
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const formatAmount = (amount: number) => {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(2)} Cr`;
    } else if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)} L`;
    } else {
      return `₹${amount.toLocaleString('en-IN')}`;
    }
  };

  const columns: LinearTableColumn<LinkedProposal>[] = [
    {
      key: 'proposal_no',
      label: 'Proposal No',
      className: 'font-medium',
      render: (proposal) => (
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <span>{proposal.proposal_no}</span>
        </div>
      )
    },
    {
      key: 'name',
      label: 'Proposal Name',
      render: (proposal) => (
        <span className="text-sm">{proposal.name}</span>
      )
    },
    {
      key: 'amount',
      label: 'Amount',
      className: 'text-right',
      render: (proposal) => (
        <span className="font-medium">{formatAmount(proposal.amount)}</span>
      )
    },
    {
      key: 'link_type',
      label: 'Type',
      render: (proposal) => getLinkTypeBadge(proposal.link_type)
    },
    {
      key: 'status',
      label: 'Status',
      render: (proposal) => getStatusBadge(proposal.status)
    },
    {
      key: 'actions',
      label: '',
      className: 'text-right',
      render: (proposal) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            handleProposalClick(proposal);
          }}
          className={linearTokens.table.actions.button}
        >
          <ExternalLink className={linearTokens.table.actions.icon} />
        </Button>
      )
    }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="text-sm text-muted-foreground">Loading proposals...</div>
      </div>
    );
  }

  if (!proposals || proposals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-32 text-center">
        <FileText className="h-8 w-8 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">No linked proposals</p>
        <p className="text-xs text-muted-foreground">
          Proposals using this project's budget will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium">Linked Proposals</h3>
          <p className="text-xs text-muted-foreground">
            {proposals.length} proposal{proposals.length !== 1 ? 's' : ''} using this project's budget
          </p>
        </div>
      </div>

      <LinearTable
        columns={columns}
        data={proposals}
        onRowClick={handleProposalClick}
        emptyMessage="No linked proposals found"
      />
    </div>
  );
};

