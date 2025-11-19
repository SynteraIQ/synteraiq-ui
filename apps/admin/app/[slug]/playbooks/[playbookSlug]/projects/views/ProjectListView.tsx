'use client';

import { useState } from 'react';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { ProjectList } from '@/src/features/capex/projects/ui/ProjectList';
import { ProjectsSpreadsheetView } from '@/src/features/capex/projects/ui/ProjectsSpreadsheetView';
import { useProjectIQ } from '@/src/capex/providers/ProjectIQContext';
import { ProjectDetailsTabWrapper } from '../sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../sidebars/ProjectInsightsSidebar';
import { useFilteredQuickActions } from '@/src/shared/hooks/use-filtered-quick-actions';
import { Button } from '@synteraiq/design-system';
import { List, Table } from 'lucide-react';
// Removed: exportWithPermissions, PERMISSIONS - READ is public to all authenticated users

type ViewMode = 'list' | 'spreadsheet';

export const ProjectListViewComponent = () => {
    const [viewMode, setViewMode] = useState<ViewMode>('list');
    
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
    } = useProjectIQ();

    // Get rich quick actions for Project IQ filtered by permissions
    const quickActions = useFilteredQuickActions('project');

    return (
        <PlaybookIQPanelView
            inputPlaceholder="Ask about projects, budgets, timelines, or get insights..."
            quickActions={quickActions} isSidebarOpenByDefault={true}
            sidebarTabs={[
                { id: 'insights', label: 'Insights', component: <ProjectInsightsSidebar /> },
                { id: 'details', label: 'Details', component: <ProjectDetailsTabWrapper /> },
            ]}
        >
            {/* View Toggle */}
            <div className="flex items-center justify-end gap-2 mb-4 px-4 py-2 border-b border-border/40">
                <div className="flex items-center gap-1 p-0.5 bg-muted/50 rounded-md border border-border/40">
                    <Button
                        variant={viewMode === 'list' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('list')}
                        className={`text-xs h-8 px-3 transition-all ${
                            viewMode === 'list' 
                                ? 'bg-background shadow-sm' 
                                : 'hover:bg-muted/80'
                        }`}
                    >
                        <List className="h-4 w-4 mr-1.5" />
                        List
                    </Button>
                    <Button
                        variant={viewMode === 'spreadsheet' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('spreadsheet')}
                        className={`text-xs h-8 px-3 transition-all ${
                            viewMode === 'spreadsheet' 
                                ? 'bg-background shadow-sm' 
                                : 'hover:bg-muted/80'
                        }`}
                    >
                        <Table className="h-4 w-4 mr-1.5" />
                        Table
                    </Button>
                </div>
            </div>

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
