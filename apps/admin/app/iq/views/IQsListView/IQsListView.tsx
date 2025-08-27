import { IqCardProps } from '@/src/features/iq/ui/IqCards/IqCard';
import { IqCardsList } from '@/src/features/iq/ui/IqCards/IqCardsList';
import { Header, IQPanelView } from '@synteraiq/design-system';
import { BarChart3, CalendarClock, CalendarRange, CheckCircle2, ClipboardList, FileEdit, FilePlus, FolderKanban, ShieldCheck, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

export const IQsListView = () => {

    const router = useRouter();



    const iqCards: IqCardProps[] = [
        {
            title: 'AOP IQ',
            description: 'Align CAPEX planning with the Annual Operating Plan (AOP).',
            icon: <FilePlus className="h-5 w-5 text-primary" />,
            href: '/finance/capex/aop',
        },
        {
            title: 'Projects IQ',
            description: 'Oversee and manage ongoing CAPEX projects in one place.',
            icon: <FolderKanban className="h-5 w-5 text-primary" />,
            href: '/finance/capex/projects',
        },
        {
            title: 'Proposal IQ',
            description: 'Create and manage new CAPEX proposals with structured workflows.',
            icon: <ClipboardList className="h-5 w-5 text-primary" />,
            href: '/finance/capex/proposals',
            additionalInfo: 'List and manage new CAPEX proposals with structured workflows.',

        },
        {
            title: 'Approval IQ',
            description: 'Track and process CAPEX approval requests efficiently.',
            icon: <CalendarClock className="h-5 w-5 text-primary" />,
            href: '/finance/capex/approvals',
        },
        // {
        //     title: 'Analytics IQ',
        //     description: 'Gain insights with CAPEX spend trends, KPIs, and dashboards.',
        //     icon: <BarChart3 className="h-5 w-5 text-primary" />,
        //     href: '/finance/capex/analytics',
        // },
        {
            title: 'RBAC IQ',
            description: 'Control user roles, permissions, and secure access for CAPEX.',
            icon: <ShieldCheck className="h-5 w-5 text-primary" />,
            href: '/finance/capex/rbac',
        },
    ];

    return (
        <IQPanelView

            quickActions={[
                {
                    id: 'create-proposal',
                    label: '📝 Create a Proposal',
                    href: '/finance/capex/proposals?view=create-proposal',
                },
                {
                    id: 'list-approvals',
                    label: '☑️ List Approvals',
                    href: '/finance/capex/approvals',
                },
                {
                    id: 'upload-aop',
                    label: '📄 Upload AOP',
                    href: '/finance/capex/aop',
                },
                {
                    id: 'list-projects',
                    label: '🗃️ See Projects',
                    href: '/finance/capex/projects',
                },
            ]}
        >
            <Header
                title="Intelligence Hub"
                description="AI-powered IQs Panel Management"
                icon={
                    <Sparkles className="h-5 w-5 text-primary" />
                }
            />

            <IqCardsList cards={iqCards} />

        </IQPanelView>
    );
}