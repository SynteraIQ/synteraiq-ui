'use client';

import React, { useState, useMemo } from 'react';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { ProjectList } from '@/src/features/playbooks/capex/projects/ui/ProjectList';
import { ProjectsSpreadsheetView } from '@/src/features/playbooks/capex/projects/ui/ProjectsSpreadsheetView';
import { CreateProjectDialog } from '@/src/features/playbooks/capex/projects/ui';
import { useProjectIQ } from '@/src/features/playbooks/capex/providers/ProjectIQContext';
import { ProjectDetailsTabWrapper } from '../sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../sidebars/ProjectInsightsSidebar';
import { Button, SearchBar } from '@synteraiq/design-system';
import { List, Table, Download, Loader2, Plus } from 'lucide-react';
import { useParams } from 'next/navigation';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
// Removed: exportWithPermissions, PERMISSIONS - READ is public to all authenticated users

type ViewMode = 'list' | 'spreadsheet';

export const ProjectListViewComponent = () => {
  const params = useParams();
  const playbookSlug = params?.playbookSlug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [isExporting, setIsExporting] = useState(false);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const { hasPermissions } = usePermissions();

    const {
        projects,
        selectedProject,
        handleProjectClick,
        sortBy,
        sortOrder,
        handleSort,
        totalCount,
        currentPage,
        totalPages,
        pageSize,
        handlePageChange,
        handlePageSizeChange,
        setSearchQuery,
        searchQuery,
        refreshProjects,
    } = useProjectIQ();

    // Check permissions for creating projects
    const canCreate = hasPermissions('capex.project.create');
    
    // Handle create project success
    const handleCreateSuccess = () => {
        // Refresh projects to show the newly created project
        refreshProjects();
        setIsCreateDialogOpen(false);
    };

    // Custom quick actions with create project
    const customQuickActions = [
        ...(canCreate ? [{
            id: 'create-project',
            label: '➕ Create New Project',
            description: 'Add a new AOP project with year allocations',
            category: 'create' as const,
            onClick: () => setIsCreateDialogOpen(true),
            requiredPermissions: 'capex.project.create' as any,
        }] : []),
    ];

    // Get rich quick actions for Project IQ filtered by permissions
    const quickActions = useFilteredQuickActions('project', customQuickActions as any);

  // Memoize sidebarTabs to prevent infinite re-renders
  // IQPanelView's useEffect depends on sidebarTabs, so creating new array on every render causes loops
  const sidebarTabs = useMemo(() => [
    { id: 'insights', label: 'Insights', component: <ProjectInsightsSidebar /> },
    { id: 'details', label: 'Details', component: <ProjectDetailsTabWrapper /> },
  ], []);

  // Export handler - calls backend export endpoint
  const handleExport = async () => {
    if (isExporting) return;

    setIsExporting(true);
    const toastId = toast.loading('Preparing export...', {
      description: `Exporting ${totalCount || 0} projects`,
    });

    try {
      if (totalCount === 0) {
        toast.error('No records to export', { id: toastId }); 
        return;
      }

      // Build query params for export endpoint
      const searchParams = new URLSearchParams();
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }
      if (searchQuery) {
        searchParams.set('search_term', searchQuery);
      }
      searchParams.set('sort_by', sortBy || 'created_at');
      searchParams.set('sort_order', sortOrder || 'asc');
      searchParams.set('format', 'xlsx');

      // Call backend export endpoint
      const url = `/playbooks/${playbookSlug}/aop/projects/export?${searchParams.toString()}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to export projects');
      }

      // Get the blob from response
      const blob = await response.blob();

      // Create download link
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `projects-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      toast.success('Export successful!', {
        id: toastId,
        description: `Exported ${totalCount} projects to Excel`,
      });
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Export failed', {
        id: toastId,
        description: error instanceof Error ? error.message : 'Failed to export projects',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <PlaybookIQPanelView
      inputPlaceholder="Ask about projects, budgets, timelines, or get insights..."
      isSidebarOpenByDefault={true}
      sidebarTabs={sidebarTabs}
    >
      {/* Unified Toolbar: Search + View Toggle + Actions */}
      <div className="flex items-center gap-3 mb-4">
        {/* Search Bar - takes remaining space */}
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by Project No, Name, or Department..."
        />

        {/* View Toggle */}
        <div className="flex items-center gap-1 p-0.5 bg-muted/50 rounded-md border border-border/40">
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
            className="text-xs h-8 px-3"
          >
            <List className="h-4 w-4 mr-1.5" />
            List
          </Button>
          <Button
            variant={viewMode === 'spreadsheet' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('spreadsheet')}
            className="text-xs h-8 px-3"
          >
            <Table className="h-4 w-4 mr-1.5" />
            Table
          </Button>
        </div>

        {/* Export Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          disabled={isExporting || totalCount === 0}
          className="h-8 px-3 text-xs border-border/60 hover:bg-muted/50"
        >
          {isExporting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="h-3.5 w-3.5 mr-1.5" />
              Export
            </>
          )}
        </Button>
      </div>

                {/* View Toggle */}
                <div className="flex items-center gap-1 p-0.5 bg-muted/50 rounded-md border border-border/40">
                    <Button
                        variant={viewMode === 'list' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('list')}
                        className="text-xs h-8 px-3"
                    >
                        <List className="h-4 w-4 mr-1.5" />
                        List
                    </Button>
                    <Button
                        variant={viewMode === 'spreadsheet' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('spreadsheet')}
                        className="text-xs h-8 px-3"
                    >
                        <Table className="h-4 w-4 mr-1.5" />
                        Table
                    </Button>
                </div>

                {/* Create Project Button */}
                {canCreate && (
                    <Button
                        variant="default"
                        size="sm"
                        onClick={() => setIsCreateDialogOpen(true)}
                        className="h-8 px-3 text-xs"
                    >
                        <Plus className="h-3.5 w-3.5 mr-1.5" />
                        Create Project
                    </Button>
                )}

                {/* Export Button */}
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExport}
                    disabled={isExporting || totalCount === 0}
                    className="h-8 px-3 text-xs border-border/60 hover:bg-muted/50"
                >
                    {isExporting ? (
                        <>
                            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                            Exporting...
                        </>
                    ) : (
                        <>
                            <Download className="h-3.5 w-3.5 mr-1.5" />
                            Export
                        </>
                    )}
                </Button>
            </div>

            {/* Create Project Dialog */}
            <CreateProjectDialog
                isOpen={isCreateDialogOpen}
                onClose={() => setIsCreateDialogOpen(false)}
                onSuccess={handleCreateSuccess}
            />

            {/* Conditional Render */}
            {viewMode === 'list' ? (
                <ProjectList
                    project={projects}
                    selectedProject={selectedProject}
                    onSelectProject={handleProjectClick}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    onSort={handleSort}
                    totalCount={totalCount}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                />
            ) : (
                <ProjectsSpreadsheetView
                    projects={projects}
                    selectedProject={selectedProject}
                    onSelectProject={handleProjectClick}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    onSort={handleSort}
                    totalCount={totalCount}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                />
            )}
        </PlaybookIQPanelView>
    );
}

// No permission protection on the view itself - READ is public to all authenticated users
// CREATE/UPDATE/DELETE permissions are checked for action buttons within the component
export const ProjectListView = ProjectListViewComponent;
