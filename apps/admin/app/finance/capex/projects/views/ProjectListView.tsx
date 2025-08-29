import { Header, IQPanelView } from '@synteraiq/design-system';
import { ShieldQuestionMark } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ProjectList } from '@/src/features/projects/ui/ProjectList/ProjectList';
import { useProjectIQ } from '@/app/finance/capex/projects/ProjectIQContext';
import { ProjectDetailsTabWrapper } from '../sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../sidebars/ProjectInsightsSidebar';
import { getQuickActionsForIQ } from '@/src/config/iq-quick-actions';

export const ProjectListView = () => {
    const router = useRouter();
    const { projects, selectedProject, handleProjectClick } = useProjectIQ();

    const handleGoBack = () => {
        router.push('/iq');
    };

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
            <Header
                backButton
                onBack={handleGoBack}
                title="Projects"
                description="Projects"
                icon={<ShieldQuestionMark className="h-4 w-4 text-blue-600" />}
            />

            <ProjectList
                project={projects}
                selectedProject={selectedProject}
                onSelectProject={handleProjectClick}
            />
        </IQPanelView>
    );
}