'use client';

import { AIPopup, AIPopupWrapper, Button, ActionSuggestions } from "@synteraiq/design-system";
import { FolderKanban, Plus } from 'lucide-react';
import { useState } from 'react';
import { useFetchProjects } from '@/shared/fetch/projects/useFetchProjects';
import { GetProjectItem } from '@/types/projects/get-projects';
import AssistantFlow from './assistant/AssistantFlow';
import { messageSuggestions } from './assistant/messageSuggestions';
import { ProjectsFilters } from './components/ProjectsFilters';
import { ProjectsList } from './components/ProjectsList';
import Link from 'next/link';

export default function ProjectsPage() {
  // Projects state
  const [selectedProject, setSelectedProject] = useState<GetProjectItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Fetch projects
  const {
    data: projects = [],
    isLoading: isLoadingProjects
  } = useFetchProjects({
    page: currentPage,
    pageSize,
    status: statusFilter !== 'all' ? statusFilter : undefined,
    search: searchTerm
  });

  // For now, we'll handle pagination client-side since the API returns an array
  const totalCount = projects.length;
  const totalPages = Math.ceil(totalCount / pageSize);
  const paginatedProjects = projects.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  // Show loading state
  if (isLoadingProjects) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
      <AIPopupWrapper>
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Projects</h1>
            <p className="text-gray-600 mt-2">Manage your CapEx projects and track their progress</p>
          </div>
          <Link href="/capex-proposal">
            <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white">
              <Plus className="h-4 w-4 mr-2" />
              New CapEx Proposal
            </Button>
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="mb-6">
          <ActionSuggestions 
            title="Quick actions:"
            suggestions={[
              {
                id: 'create-proposal',
                label: 'Create new CapEx proposal',
                icon: '➕',
                action: () => window.location.href = '/capex-proposal',
                variant: 'primary'
              },
              {
                id: 'filter-active',
                label: 'Show active projects only',
                icon: '🔄',
                action: () => setStatusFilter('active'),
                variant: 'default'
              },
              {
                id: 'export-projects',
                label: 'Export projects report',
                icon: '📊',
                action: () => console.log('Export projects'),
                variant: 'default'
              },
              {
                id: 'project-analytics',
                label: 'View project analytics',
                icon: '📈',
                action: () => window.location.href = '/analytics',
                variant: 'default'
              },
              {
                id: 'check-approvals',
                label: 'Check pending approvals',
                icon: '⏳',
                action: () => window.location.href = '/approvals',
                variant: 'secondary'
              }
            ]}
          />
        </div>

        {/* Filters */}
        <ProjectsFilters
          searchTerm={searchTerm}
          statusFilter={statusFilter}
          onSearchChange={setSearchTerm}
          onStatusFilterChange={setStatusFilter}
        />

        {projects.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-lg shadow-md border-0 p-6 text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <FolderKanban className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">No projects yet</h3>
            <p className="text-gray-600 mb-4 text-sm max-w-sm mx-auto leading-relaxed">
              Projects will appear here when CapEx proposals are approved and initiated. Get started by creating your first proposal.
            </p>
            <Link href="/capex-proposal">
              <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md hover:shadow-lg transition-all duration-300 px-4 py-2 text-sm w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Create CapEx Proposal
              </Button>
            </Link>
          </div>
        ) : (
          /* Projects List */
          <ProjectsList
            projects={paginatedProjects}
            selectedProject={selectedProject}
            onSelectProject={setSelectedProject}
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalCount={totalCount}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        )}

        <AIPopup
          title="Projects Assistant"
          headerClassName="bg-gradient-to-r from-blue-500 to-blue-600"
          messageSuggestions={messageSuggestions}
        >
          <AssistantFlow />
        </AIPopup>
      </AIPopupWrapper>
    </div>
  );
}