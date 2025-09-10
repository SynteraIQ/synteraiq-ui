import { HeaderV2, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { ProjectList } from '@/src/features/projects/ui/ProjectList';
import { useProjectIQ } from '@/src/providers/ProjectIQContext';
import { ProjectDetailsTabWrapper } from '../sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../sidebars/ProjectInsightsSidebar';
import { getQuickActionsForIQ } from '@/src/config/iq-quick-actions';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

export const ProjectListView = () => {
    const {
        projects,
        paginatedProjects,
        selectedProject,
        handleProjectClick,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        handlePageChange,
        handlePageSizeChange,
        setFilteredProjects
    } = useProjectIQ();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
    const { LeftSidebarButton, SidebarButton } = useIqPanel();

    // Get rich quick actions for Project IQ
    const quickActions = getQuickActionsForIQ('project');

    return (
        <IQPanelView
            inputPlaceholder="Ask about projects, budgets, timelines, or get insights..."
            quickActions={quickActions}
            isSidebarOpenByDefault={false}
            sidebarTabs={[
                { id: 'insights', label: 'Insights', component: <ProjectInsightsSidebar /> },
                { id: 'details', label: 'Details', component: <ProjectDetailsTabWrapper /> },
            ]}
            leftSidebarTabs={[
                { id: 'insights', label: 'Insights', component: <ProjectInsightsSidebar /> },
                { id: 'details', label: 'Details', component: <ProjectDetailsTabWrapper /> },
            ]}
            isLeftSidebarOpenByDefault={true}
        >
            <HeaderV2
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
                subtitle={`${totalCount} projects`}
                rightElements={<SidebarButton />}
                leftElements={<LeftSidebarButton />}
            />

            <div className="px-4 py-1">
                <ProjectList
                    project={projects}
                    paginatedProjects={paginatedProjects}
                    selectedProject={selectedProject}
                    onSelectProject={handleProjectClick}
                    onFilteredProjectsChange={setFilteredProjects}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    page_size={pageSize}
                    totalCount={totalCount}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                />
            </div>
        </IQPanelView>
    );
}