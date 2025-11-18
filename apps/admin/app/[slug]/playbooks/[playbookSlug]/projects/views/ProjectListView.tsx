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
import { List, FileSpreadsheet } from 'lucide-react';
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
        hasMore,
        isLoadingMore,
        loadMoreProjects,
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
            <div className="flex items-center justify-end gap-2 mb-4 px-4">
                <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
                    <Button
                        variant={viewMode === 'list' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('list')}
                        className="text-xs h-7"
                    >
                        <List className="h-3.5 w-3.5 mr-1.5" />
                        List View
                    </Button>
                    <Button
                        variant={viewMode === 'spreadsheet' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('spreadsheet')}
                        className="text-xs h-7"
                    >
                        <FileSpreadsheet className="h-3.5 w-3.5 mr-1.5" />
                        Excel View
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
                    hasMore={hasMore}
                    isLoadingMore={isLoadingMore}
                    onLoadMore={loadMoreProjects}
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
                    hasMore={hasMore}
                    isLoadingMore={isLoadingMore}
                    onLoadMore={loadMoreProjects}
                />
            )}
        </PlaybookIQPanelView>
    );
}

// No permission protection on the view itself - READ is public to all authenticated users
// CREATE/UPDATE/DELETE permissions are checked for action buttons within the component
export const ProjectListView = ProjectListViewComponent;
