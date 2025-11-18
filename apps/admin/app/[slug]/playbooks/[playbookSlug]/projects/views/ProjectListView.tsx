import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { ProjectList } from '@/src/features/capex/projects/ui/ProjectList';
import { useProjectIQ } from '@/src/capex/providers/ProjectIQContext';
import { ProjectDetailsTabWrapper } from '../sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../sidebars/ProjectInsightsSidebar';
import { useFilteredQuickActions } from '@/src/shared/hooks/use-filtered-quick-actions';
// Removed: exportWithPermissions, PERMISSIONS - READ is public to all authenticated users

export const ProjectListViewComponent = () => {
    const {
        projects,
        selectedProject,
        handleProjectClick,
        sortBy,
        sortOrder,
        handleSort,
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

            <ProjectList
                project={projects}
                selectedProject={selectedProject}
                onSelectProject={handleProjectClick}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
            />
        </PlaybookIQPanelView>
    );
}

// No permission protection on the view itself - READ is public to all authenticated users
// CREATE/UPDATE/DELETE permissions are checked for action buttons within the component
export const ProjectListView = ProjectListViewComponent;
