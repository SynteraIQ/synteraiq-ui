import { getQuickActionsForIQ } from '@/src/config/iq-quick-actions';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { WelcomeMessage } from '@/src/ui/WelcomeMessage/WelcomeMessage';
import { FaqQuestions, HeaderV2, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { LeftExampleSidebar } from '../sidebars/LeftSidebarExample';

export const ExampleView = () => {

    const { updateActiveView, SidebarButton, handleActionExecution, setActiveSidebarTabById, setIsSidebarOpen } = useIqPanel();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
    const { LeftSidebarButton } = useIqPanel();


    // Get rich quick actions for Proposal IQ
    const baseQuickActions = getQuickActionsForIQ('proposal');

    const quickActions = [...baseQuickActions];

    const faqQuestions = [
        {
            id: '1',
            question: 'What is SynteraIQ?',
            answer: 'SynteraIQ is a platform for managing proposals and projects.'
        },
        {
            id: '2',
            question: 'How do I create a proposal?',
            answer: 'To create a proposal, go to the Proposals page and click the "New Proposal" button.'
        },
        {
            id: '3',
            question: 'How do I view a proposal?',
            answer: 'To view a proposal, go to the Proposals page and click the "View" button next to the proposal you want to view.'
        },
        {
            id: '4',
            question: 'How do I edit a proposal?',
            answer: 'To edit a proposal, go to the Proposals page and click the "Edit" button next to the proposal you want to edit.'
        },
        {
            id: '5',
            question: 'How do I delete a proposal?',
            answer: 'To delete a proposal, go to the Proposals page and click the "Delete" button next to the proposal you want to delete.'
        },
    ];




    const sidebarTabs = [

        { id: 'faq', label: 'FAQ', component: <FaqQuestions questions={faqQuestions} /> },
    ];

    const leftSidebarTabs = [
        { id: 'left-example', label: 'Left Example', component: <LeftExampleSidebar /> },
    ];




    return (
        <IQPanelView quickActions={quickActions} isLeftSidebarOpenByDefault={true} shouldShowLeftSidebarHeader={true} shouldShowSidebarHeader={false} sidebarTabs={sidebarTabs} leftSidebarTabs={leftSidebarTabs} inputPlaceholder="Ask about proposals, templates, workflows, or get best practices..." isSidebarOpenByDefault={false}>
            <HeaderV2
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
                subtitle="Example View"
                rightElements={<SidebarButton />}
                leftElements={<LeftSidebarButton />}
            />

            <div className="px-4 py-1">

                {/* IQ Panel Configuration Guide */}
                <div className="max-w-6xl mx-auto space-y-4">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-4 border border-primary/20">
                        <h2 className="text-lg font-semibold text-foreground mb-2">🎯 IQ Panel Configuration Guide</h2>
                        <p className="text-sm text-muted-foreground">
                            Master the IQ Panel's sidebar and header configurations with these comprehensive examples
                        </p>
                    </div>

                    {/* Configuration Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Sidebar Visibility Control */}
                        <div className="bg-card border rounded-lg p-4 space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-blue-500/10 rounded-md">
                                    <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                                <h3 className="text-sm font-semibold">Sidebar Visibility</h3>
                            </div>
                            <div className="space-y-2">
                                <code className="block text-xs bg-muted/50 p-2 rounded">
                                    isLeftSidebarOpenByDefault={true}
                                </code>
                                <code className="block text-xs bg-muted/50 p-2 rounded">
                                    isSidebarOpenByDefault={false}
                                </code>
                                <p className="text-xs text-muted-foreground">
                                    Control initial visibility of left and right sidebars
                                </p>
                            </div>
                        </div>

                        {/* Header Control */}
                        <div className="bg-card border rounded-lg p-4 space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-green-500/10 rounded-md">
                                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                </div>
                                <h3 className="text-sm font-semibold">Header Configuration</h3>
                            </div>
                            <div className="space-y-2">
                                <code className="block text-xs bg-muted/50 p-2 rounded">
                                    shouldShowLeftSidebarHeader={true}
                                </code>
                                <code className="block text-xs bg-muted/50 p-2 rounded">
                                    shouldShowSidebarHeader={false}
                                </code>
                                <p className="text-xs text-muted-foreground">
                                    Toggle header visibility for each sidebar independently
                                </p>
                            </div>
                        </div>

                        {/* Programmatic Control */}
                        <div className="bg-card border rounded-lg p-4 space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-purple-500/10 rounded-md">
                                    <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                                    </svg>
                                </div>
                                <h3 className="text-sm font-semibold">Programmatic Control</h3>
                            </div>
                            <div className="space-y-2">
                                <code className="block text-xs bg-muted/50 p-2 rounded font-mono">
                                    const {'{'} setActiveSidebarTabById, setActiveLeftSidebarTabById {'}'} = useIqPanel()
                                </code>
                                <div className="space-y-1">
                                    <code className="block text-xs bg-muted/50 p-2 rounded">
                                        setActiveSidebarTabById('faq')
                                    </code>
                                    <code className="block text-xs bg-muted/50 p-2 rounded">
                                        setActiveLeftSidebarTabById('settings')
                                    </code>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Programmatically switch tabs using their IDs
                                </p>
                            </div>
                        </div>

                        {/* Tab Structure */}
                        <div className="bg-card border rounded-lg p-4 space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-orange-500/10 rounded-md">
                                    <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <h3 className="text-sm font-semibold">Tab Structure</h3>
                            </div>
                            <div className="space-y-2">
                                <code className="block text-xs bg-muted/50 p-2 rounded font-mono">
                                    {`const tabs = [{
  id: 'unique-id',
  label: 'Tab Label',
  component: <Component />
}]`}
                                </code>
                                <p className="text-xs text-muted-foreground">
                                    Define tabs with unique IDs, labels, and React components
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Interactive Features */}
                    <div className="bg-gradient-to-r from-accent/50 to-accent/30 rounded-lg p-4 border border-accent">
                        <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                            <span className="text-lg">✨</span>
                            Interactive Features
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="bg-background/80 rounded p-3">
                                <h4 className="text-xs font-medium mb-1">Toggle Sidebars</h4>
                                <p className="text-xs text-muted-foreground">
                                    Use <code className="bg-muted px-1 rounded">setIsSidebarOpen()</code> and
                                    <code className="bg-muted px-1 rounded ml-1">setIsLeftSidebarOpen()</code>
                                </p>
                            </div>
                            <div className="bg-background/80 rounded p-3">
                                <h4 className="text-xs font-medium mb-1">Dynamic Tabs</h4>
                                <p className="text-xs text-muted-foreground">
                                    Update tabs array with <code className="bg-muted px-1 rounded">setSidebarTabs()</code>
                                </p>
                            </div>
                            <div className="bg-background/80 rounded p-3">
                                <h4 className="text-xs font-medium mb-1">Custom Actions</h4>
                                <p className="text-xs text-muted-foreground">
                                    Pass <code className="bg-muted px-1 rounded">quickActions</code> prop for AI commands
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Pro Tips */}
                    <div className="bg-muted/30 rounded-lg p-4 border border-muted-foreground/20">
                        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                            <span className="text-lg">💡</span>
                            Pro Tips
                        </h3>
                        <ul className="space-y-2">
                            <li className="flex items-start gap-2">
                                <span className="text-primary mt-0.5">•</span>
                                <span className="text-xs text-muted-foreground">
                                    Desktop screens (≥1024px) automatically open the right sidebar by default for better UX
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-primary mt-0.5">•</span>
                                <span className="text-xs text-muted-foreground">
                                    Use <code className="bg-muted px-1 rounded">useIqPanel()</code> hook to access all panel controls and state
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-primary mt-0.5">•</span>
                                <span className="text-xs text-muted-foreground">
                                    Sidebar buttons (<code className="bg-muted px-1 rounded">{'<SidebarButton />'}</code> and <code className="bg-muted px-1 rounded">{'<LeftSidebarButton />'}</code>) automatically handle toggle state
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-primary mt-0.5">•</span>
                                <span className="text-xs text-muted-foreground">
                                    Headers can be hidden to create immersive full-content experiences in sidebars
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

            </div>
        </IQPanelView>
    );
}