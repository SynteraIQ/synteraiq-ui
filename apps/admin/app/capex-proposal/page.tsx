'use client';

import { AOPProject, CapExProposalCreate, RequestCapExProposalCreate } from '@/app/capex-proposal/types';
import { Button } from '@synteraiq/design-system';
import { FileText, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getToken, capexProposalsApi } from '../../lib/api';
import { FormCreateProposal } from './FormCreateProposal';
import { env } from '@/config/env';
import { toast } from 'sonner';

// Import reusable components
import { ProposalsList } from '../capex-proposals/components/ProposalsList';
import { ProposalDetail } from '../capex-proposals/components/ProposalDetail';
import { ProposalsFilters } from '../capex-proposals/components/ProposalsFilters';
import { Proposal } from '../capex-proposals/types';


export default function CapExRequestPage() {
  const [showForm, setShowForm] = useState(false);
  const [aopProjects, setAopProjects] = useState<AOPProject[]>([]);
  const [isLoadingAOP, setIsLoadingAOP] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Proposals state
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
  const [isLoadingProposals, setIsLoadingProposals] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [formData, setFormData] = useState<CapExProposalCreate>({
    project_name: '',
    proposal_number: '',
    department: 'N/A', // Default since we removed department field
    amount: 0,
    description: '',
    aop_project_id: '',
    category: 'unbudgeted',  // Default to unbudgeted
    business_case: '',
    expected_roi: undefined,
    cost_details: '',
    attachments: []
  });


  // Fetch AOP projects for dropdown
  const fetchAOPProjects = async () => {
    try {
      setIsLoadingAOP(true);
      console.log('fetching AOP projects');
      // Get authentication token and fetch AOP projects from backend
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/capex/aop/projects-for-proposals`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.projects) {
          setAopProjects(data.projects);
        } else {
          // Use mock data if API response is not as expected
          console.warn('AOP API response not as expected, using mock data');
          setAopProjects(getMockAOPProjects());
        }
      } else {
        // Use mock data if API fails
        console.warn('AOP API failed, using mock data');
        setAopProjects(getMockAOPProjects());
      }
    } catch (error) {
      console.error('Error fetching AOP projects:', error);
      // Use mock data as fallback
      setAopProjects(getMockAOPProjects());
    } finally {
      setIsLoadingAOP(false);
    }
  };

  // Mock AOP projects for fallback
  const getMockAOPProjects = (): AOPProject[] => [
    {
      id: '1',
      project_name: 'Cloud Infrastructure Upgrade',
      department: 'IT',
      budget_amount: 1200000,
      project_type: 'infrastructure',
      description: 'Upgrade cloud infrastructure for better performance',
      fiscal_year: 2025,
      priority: 'high',
      is_active: true
    },
    {
      id: '2',
      project_name: 'Manufacturing Equipment',
      department: 'Operations',
      budget_amount: 800000,
      project_type: 'equipment',
      description: 'New manufacturing equipment for production line',
      fiscal_year: 2025,
      priority: 'medium',
      is_active: true
    },
    {
      id: '3',
      project_name: 'Marketing Campaign Platform',
      department: 'Marketing',
      budget_amount: 500000,
      project_type: 'software',
      description: 'Digital marketing campaign management platform',
      fiscal_year: 2025,
      priority: 'low',
      is_active: true
    }
  ];

  // Load AOP projects and proposals when component mounts
  useEffect(() => {
    fetchAOPProjects();
  }, []);

  // Load proposals when pagination or filters change
  useEffect(() => {
    fetchProposals();
  }, [currentPage, pageSize, statusFilter]);

  // Fetch existing proposals with pagination
  const fetchProposals = async () => {
    try {
      setIsLoadingProposals(true);
      
      const params = {
        page: currentPage,
        page_size: pageSize,
        ...(statusFilter !== 'all' && { approval_status: statusFilter }),
      };

      const response = await capexProposalsApi.getProposals(params);
      
      if (response.items) {
        setProposals(response.items);
        setTotalCount(response.total);
        setTotalPages(response.total_pages);
      }
    } catch (error) {
      console.error('Error fetching proposals:', error);
      toast.error('Error fetching proposals');
    } finally {
      setIsLoadingProposals(false);
    }
  };

  // Handle AOP project selection
  const handleAOPProjectChange = (aopProjectId: string) => {
    if (!aopProjectId) {
      // Reset form if no AOP project selected
      setFormData(prev => ({
        ...prev,
        aop_project_id: '',
        project_name: '',
        amount: 0
      }));
      return;
    }

    // Find the selected AOP project
    const selectedProject = aopProjects.find(project => project.id === aopProjectId);
    if (selectedProject) {
      setFormData(prev => ({
        ...prev,
        aop_project_id: aopProjectId,
        project_name: selectedProject.project_name,
        amount: selectedProject.budget_amount,
        category: 'budgeted' as const
      }));
    }
  };

  // Handle category change
  const handleCategoryChange = (category: 'budgeted' | 'unbudgeted') => {
    setFormData(prev => ({
      ...prev,
      category,
      // Clear AOP project if switching to unbudgeted
      aop_project_id: category === 'unbudgeted' ? '' : prev.aop_project_id,
      // Clear project name if switching to unbudgeted
      project_name: category === 'unbudgeted' ? '' : prev.project_name
    }));
  };

  const updateFormData = (data: Partial<CapExProposalCreate>) => {
    setFormData(prev => ({ ...prev, ...data }));
  };

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsLoading(true);

      // Get authentication token and submit proposal
      const token = await getToken();

      const proposalData: RequestCapExProposalCreate = {
        project_name: formData.project_name,
        proposal_number: formData.proposal_number,
        department: 'N/A', // Default since we removed department field
        amount: formData.amount,
        description: formData.description,
        aop_project_id: formData.aop_project_id || undefined,
        category: formData.category || undefined,
        business_case: formData.business_case || undefined,
        expected_roi: formData.expected_roi,
        // parse the cost_details to a json object
        cost_details: { raw_text: formData.cost_details || '' },
        attachments: formData.attachments
      };


      const response = await fetch(`${env.API_URL}/capex/proposals/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(proposalData)
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Create proposal response:', data); // Debug log

        if (data.success) {

          // Reset form
          setFormData({
            project_name: '',
            proposal_number: '',
            department: 'N/A',
            amount: 0,
            description: '',
            aop_project_id: '',
            category: 'unbudgeted',
            business_case: '',
            expected_roi: undefined,
            cost_details: '',
            attachments: []
          });

          setShowForm(false);
          toast.success('Proposal submitted successfully!');
          // Refresh proposals list
          fetchProposals();
        } else {
          throw new Error(data.message || 'Failed to create proposal');
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create proposal');
      }
    } catch (error: any) {
      toast.error(`Error creating proposal`);
      console.error('Error creating CapEx request:', JSON.stringify(error, null, 2));
    } finally {
      // Keep form loading state only
    }
  };

  // Filter proposals (client-side search only, status filter is server-side)
  const filteredProposals = proposals.filter(proposal => {
    const matchesSearch = searchTerm === '' || 
                         proposal.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         proposal.proposal_id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Show loading state
  if (isLoadingProposals) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-orange-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-orange-50 p-6">
      <div className="max-w-7xl mx-auto">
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
            isLoadingAOP={isLoadingAOP}
            aopProjects={aopProjects}
            setShowForm={setShowForm}
            handleSubmit={handleSubmit}
            formData={formData}
            handleCategoryChange={handleCategoryChange}
            handleAOPProjectChange={handleAOPProjectChange}
            updateFormData={updateFormData}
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
              <div className="bg-white rounded-xl shadow-lg border-0 p-8 sm:p-12 text-center max-w-2xl mx-auto">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FileText className="h-8 w-8 sm:h-10 sm:w-10 text-orange-600" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">No CapEx proposals yet</h3>
                <p className="text-gray-600 mb-6 sm:mb-8 text-base sm:text-lg max-w-md mx-auto leading-relaxed">
                  Create your first CapEx proposal to get started with the approval workflow.
                </p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white shadow-lg hover:shadow-xl transition-all duration-300 px-6 sm:px-8 py-2.5 sm:py-3 text-base sm:text-lg w-full sm:w-auto"
                >
                  <Plus className="h-4 w-4 sm:h-5 sm:w-5 mr-2 sm:mr-3" />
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
      </div>
    </div>
  );
} 