'use client';

import { CapExProposalCreate, RequestCapExProposalCreate } from '@/app/capex-proposal/types';
import { env } from '@/config/env';
import { AIPopup, AIPopupWrapper, Button, useAIPopup } from "@synteraiq/design-system";
import { FileText, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { getToken } from '../../lib/api';
import { FormCreateProposal } from './FormCreateProposal';
// Removed AIPopup import as we're using an always-open panel
import { useFetchAOPProjects } from '@/shared/fetch/aop/useFetchAOPProjects';
import { useFetchCapexProposals } from '@/shared/fetch/capex/useFetchCapexProposals';

// Import reusable components
import AssistantFlow from './assistant/AssistantFlow';
import { messageSuggestions } from './assistant/messageSuggestions';
import { ProposalDetail } from './ProposalDetail';
import { ProposalsFilters } from './ProposalsFilters';
import { ProposalsList } from './ProposalsList';
import { GetProposalsItem } from '@/types/capex/get-capex';


export default function CapExRequestPage() {
  const [showForm, setShowForm] = useState(false);

  // Proposals state
  const [selectedProposal, setSelectedProposal] = useState<GetProposalsItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Use the new hooks
  const { data: aopProjects = [], isLoading: isLoadingAOP } = useFetchAOPProjects();
  const {
    data: proposalsData,
    isLoading: isLoadingProposals,
    refetch: refetchProposals
  } = useFetchCapexProposals({
    page: currentPage,
    pageSize,
    status: statusFilter !== 'all' ? statusFilter : undefined,
    search: searchTerm
  });

  const proposals = proposalsData?.proposals || [];
  const totalCount = proposalsData?.total || 0;
  const totalPages = proposalsData?.total_pages || 0;


  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  // No need for client-side filtering since we're using server-side search
  const filteredProposals = proposals;

  const {
    setIsOpen: setIsPopupOpen,
    setIsFloating: setIsPopupFloating
  } = useAIPopup();

  useEffect(() => {
    if (showForm) {
      setIsPopupOpen(false)
      setIsPopupFloating(true)
    } else {
      // we set the popup not to floating when the form stops being shown. It will still be floating if the screen is small though
      setIsPopupFloating(false)
    }
  }, [showForm])

  // Show loading state
  if (isLoadingProposals) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-orange-50 p-6">
        <div>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-orange-50 p-6">
      <AIPopupWrapper>

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">CapEx Proposals</h1>
            <p className="text-gray-600 mt-2">Manage capital expenditure proposals and approvals</p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Proposal
          </Button>
        </div>

        {/* New Request Form Modal */}
        {showForm && (
          <FormCreateProposal
            aopProjects={aopProjects}
            setShowForm={setShowForm}
            refetchProposals={refetchProposals}
          />
        )}

        {/* Proposals Interface */}
        {!showForm && (
          <>
            {/* Filters */}
            <ProposalsFilters
              searchTerm={searchTerm}
              statusFilter={statusFilter}
              onSearchChange={setSearchTerm}
              onStatusFilterChange={setStatusFilter}
            />

            {filteredProposals.length === 0 ? (
              /* Empty State */
              <div className="bg-white rounded-lg shadow-md border-0 p-6 text-center ">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-6 w-6 text-orange-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">No CapEx proposals yet</h3>
                <p className="text-gray-600 mb-4 text-sm max-w-sm mx-auto leading-relaxed">
                  Create your first CapEx proposal to get started with the approval workflow.
                </p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white shadow-md hover:shadow-lg transition-all duration-300 px-4 py-2 text-sm w-full sm:w-auto"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  New Proposal
                </Button>
              </div>
            ) : (
              /* Proposals List and Detail */
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <ProposalsList
                    proposals={filteredProposals}
                    selectedProposal={selectedProposal}
                    onSelectProposal={setSelectedProposal}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    totalCount={totalCount}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                  />
                </div>
                <div className="lg:col-span-1">
                  <ProposalDetail proposal={selectedProposal} />
                </div>
              </div>
            )}
          </>
        )}

        <AIPopup
          title="CapEx Assistant"
          headerClassName="bg-gradient-to-r from-orange-500 to-orange-600"
          messageSuggestions={messageSuggestions}
        >
          <AssistantFlow onClickNewProposal={() => setShowForm(true)} />
        </AIPopup>
      </AIPopupWrapper>
    </div>
  );
} 