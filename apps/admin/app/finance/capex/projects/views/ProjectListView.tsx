import { HeaderV2, IQPanelView } from '@synteraiq/design-system';
import { ProjectList } from '@/src/features/projects/ui/ProjectList/ProjectList';
import { useProjectIQ } from '@/app/finance/capex/projects/ProjectIQContext';
import { ProjectDetailsTabWrapper } from '../sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../sidebars/ProjectInsightsSidebar';
import { getQuickActionsForIQ } from '@/src/config/iq-quick-actions';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

export const ProjectListView = () => {
    const { projects, selectedProject, handleProjectClick, setFilteredProjects } = useProjectIQ();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

    // Get rich quick actions for Project IQ
    const quickActions = getQuickActionsForIQ('project');

    return (
        <IQPanelView
            inputPlaceholder="Ask about projects, budgets, timelines, or get insights..."
            quickActions={quickActions}
            isSidebarOpenByDefault={true}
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
                subtitle={`${projects.length} projects`}
            />

            <ProjectList
                project={projects}
                selectedProject={selectedProject}
                onSelectProject={handleProjectClick}
                onFilteredProjectsChange={setFilteredProjects}
            />
        </IQPanelView>
    );
}