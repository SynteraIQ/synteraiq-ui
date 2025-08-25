import { Header, IQPanelView } from '@synteraiq/design-system';
import { ShieldQuestionMark } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ProjectList } from '@/src/features/projects/ui/ProjectList/ProjectList';
import { useProjectIQ } from '@/app/finance/capex/projects/ProjectIQContext';
import { ProjectDetailsSidebar } from '../sidebars/ProjectDetailsSidebar';

export const ProjectListView = () => {
    const router = useRouter();
    const { projects, selectedProject, handleProjectClick } = useProjectIQ();

    const handleGoBack = () => {
        router.push('/iq');
    };

    return (
        <IQPanelView
            inputPlaceholder="Ask about Projects.."
            isSidebarOpenByDefault={true}
            sidebarTabs={[
                { id: 'details', label: 'Details', component: <ProjectDetailsSidebar /> },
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