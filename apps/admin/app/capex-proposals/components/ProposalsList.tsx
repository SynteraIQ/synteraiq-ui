'use client';

import { Button, StatusBadge, Pagination } from '@synteraiq/design-system';
import { formatCurrency } from '@synteraiq/utils';
import { Eye } from 'lucide-react';
import { Proposal } from '../types';

interface ProposalsListProps {
  proposals: Proposal[];
  selectedProposal: Proposal | null;
  onSelectProposal: (proposal: Proposal) => void;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function ProposalsList({ 
  proposals, 
  selectedProposal, 
  onSelectProposal, 
  currentPage, 
  totalPages, 
  pageSize, 
  totalCount,
  onPageChange,
  onPageSizeChange
}: ProposalsListProps) {
  if (proposals.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <p className="text-gray-500">No proposals found</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border  overflow-x-auto">
      <div className='min-w-[600px]'>
      {/* Table Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="grid grid-cols-12 md:grid-cols-12 gap-4 text-sm font-medium text-gray-600">
          <div className="col-span-3 md:col-span-2">Proposal No.</div>
          <div className="col-span-6 md:col-span-4">Project Name</div>
          <div className="col-span-3 md:col-span-3 hidden sm:block">Status</div>
          <div className="hidden md:block md:col-span-2">Amount</div>
          <div className="hidden md:block md:col-span-1">Actions</div>
        </div>
      </div>

      {/* Table Body */}
      <div className="divide-y divide-gray-200">
        {proposals.map((proposal) => (
          <div
            key={proposal.id}
            className={`px-6 py-4 hover:bg-gray-50 cursor-pointer ${
              selectedProposal?.id === proposal.id ? 'bg-orange-50 border-l-4 border-orange-500' : ''
            }`}
            onClick={() => onSelectProposal(proposal)}
          >
            <div className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-2">
                <p className="font-semibold text-gray-900">{proposal.proposal_id}</p>
              </div>
              <div className="col-span-4">
                <p className="font-medium text-gray-900">{proposal.project_name}</p>
              </div>
              <div className="col-span-3">
                <StatusBadge status={proposal.approval_status} />
              </div>
              <div className="col-span-2">
                <p className="font-semibold text-gray-900">{formatCurrency(proposal.amount)}</p>
              </div>
              <div className="col-span-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectProposal(proposal);
                  }}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        totalCount={totalCount}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
      </div>
    </div>
  );
}