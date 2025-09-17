import { HeaderV2, IQPanelView } from '@synteraiq/design-system';
import { ProjectList } from '@/src/features/projects/ui/ProjectList';
import { useProjectIQ } from '@/src/providers/ProjectIQContext';
import { ProjectDetailsTabWrapper } from '../sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../sidebars/ProjectInsightsSidebar';
import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

export const ProjectListViewComponent = () => {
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

    // Get rich quick actions for Project IQ filtered by permissions
    const quickActions = useFilteredQuickActions('project');

    return (
        <IQPanelView
            inputPlaceholder="Ask about projects, budgets, timelines, or get insights..."
            quickActions={quickActions} isSidebarOpenByDefault={true}
            sidebarTabs={[
                { id: 'insights', label: 'Insights', component: <ProjectInsightsSidebar /> },
                { id: 'details', label: 'Details', component: <ProjectDetailsTabWrapper /> },
            ]}
        >
            <HeaderV2
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
                subtitle={`${totalCount} projects`}
            />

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
        </IQPanelView>
    );
}

export const ProjectListView = exportWithPermissions(ProjectListViewComponent, [PERMISSIONS.CAPEX_PROJECT.READ]);
