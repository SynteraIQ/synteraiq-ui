'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { ProjectList } from '@/src/features/playbooks/capex/projects/ui/ProjectList';
import { ProjectsSpreadsheetView } from '@/src/features/playbooks/capex/projects/ui/ProjectsSpreadsheetView';
import { ProjectPortfolioSummaryStrip } from '@/src/features/playbooks/capex/projects/ui/ProjectPortfolioSummaryStrip';
import { CreateProjectDialog } from '@/src/features/playbooks/capex/projects/ui';
import { useProjectIQ } from '@/src/features/playbooks/capex/providers/ProjectIQContext';
import { useFetchAOPProjectMetadata } from '@/src/features/playbooks/capex/projects/api/useFetchAOPProjectMetadata';
import { ProjectDetailsTabWrapper } from '../sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../sidebars/ProjectInsightsSidebar';
import { Button, SearchBar, Select } from '@synteraiq/design-system';
import { List, Table, Download, Loader2, Plus } from 'lucide-react';
import { useParams } from 'next/navigation';
import { env } from '@/src/features/platform/common/config/env';
import { getAuthHeaders } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

type ViewMode = 'list' | 'spreadsheet';

export const ProjectListViewComponent = () => {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  // Account-level playbooks: `[slug]` is the account slug, not a workspace — only pass workspace when route has workspaceSlug (OU-scoped).
  const workspaceSlug = (params as { workspaceSlug?: string }).workspaceSlug;

    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [isExporting, setIsExporting] = useState(false);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const { hasPermissions } = usePermissions();

    // Fiscal years from AOP metadata (data-driven: distinct years from aop_project_years table)
    const { data: aopMetadata } = useFetchAOPProjectMetadata({ playbookSlug, workspaceSlug });
    const currentFiscalYear = aopMetadata?.current_fiscal_year;
    const fiscalYears = aopMetadata?.fiscal_years ?? [];
    const [highlightFiscalYear, setHighlightFiscalYear] = useState<number | null>(null);
    useEffect(() => {
      if (currentFiscalYear != null) {
        setHighlightFiscalYear((prev) => prev ?? currentFiscalYear);
      }
    }, [currentFiscalYear]);
    const fyForColumns = highlightFiscalYear ?? currentFiscalYear ?? new Date().getFullYear();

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
      // Match GET /projects/search (useFetchProjects) so export rows align with the grid
      searchParams.set('default_to_current_fy', 'true');

      // Binary download: use fetch + auth only (fetchClient adds Content-Type: application/json to GETs)
      const path = `/playbooks/${playbookSlug}/aop/projects/export?${searchParams.toString()}`;
      const auth = await getAuthHeaders();
      const response = await fetch(`${env.API_URL}${path}`, {
        method: 'GET',
        headers: { Authorization: auth.Authorization },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({})) as Record<string, unknown>;
        const detail = errorData.detail;
        const detailMsg =
          typeof detail === 'string'
            ? detail
            : detail && typeof detail === 'object' && 'message' in detail
              ? String((detail as { message?: string }).message)
              : '';
        const message =
          (typeof errorData.message === 'string' && errorData.message) ||
          detailMsg ||
          'Failed to export projects';
        throw new Error(message);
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
      sidebarWidth="narrow"
    >
      <ProjectPortfolioSummaryStrip highlightFiscalYear={highlightFiscalYear} />

      {/* Unified Toolbar: Search + FY highlight + View Toggle + Actions */}
      <div className="flex items-center gap-3 mb-4">
        {/* Search Bar - takes remaining space */}
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by Project No, Name, or Department..."
        />

        {fiscalYears.length > 0 && (
          <Select
            value={String(fyForColumns)}
            onValueChange={(v) => setHighlightFiscalYear(parseInt(v, 10))}
            options={fiscalYears.map((y) => ({
              value: String(y),
              label: `Highlight: FY ${y}`,
            }))}
            className="h-9 w-40 text-xs shrink-0"
          />
        )}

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
        currentFiscalYear={currentFiscalYear || new Date().getFullYear()}
        playbookSlug={playbookSlug}
        workspaceSlug={workspaceSlug}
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
          currentFiscalYear={currentFiscalYear || new Date().getFullYear()}
          highlightFiscalYear={fyForColumns}
          playbookSlug={playbookSlug}
          workspaceSlug={workspaceSlug}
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

export const ProjectListView = exportWithPermissions(ProjectListViewComponent, [
  PERMISSIONS.CAPEX_PROJECT.READ,
  PERMISSIONS.CAPEX_PROJECT.CREATE,
  PERMISSIONS.CAPEX_PROJECT.ADMIN,
  PERMISSIONS.ACCOUNT.ADMIN,
  PERMISSIONS.SYSTEM.ADMIN,
]);
