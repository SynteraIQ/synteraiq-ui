import { HeaderV2, IQPanelView, Card, MetricCard, ModuleCard } from '@synteraiq/design-system';
import { TrendingUp, Wrench, BookOpen, Database, CheckCircle, Layers, Sparkles, Link, Brain, Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getQuickActionsForIQ } from '@/src/config/iq-quick-actions';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

export const IQsListView = () => {
    const router = useRouter();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

    // Platform IQs - Foundational modules that work across all domains
    const platformIQs = [
        {
            title: '📚 KnowledgeIQ',
            description: 'AI-powered knowledge management & insights',
            icon: BookOpen,
            href: '/knowledge',
            badge: 'Beta',
            badgeVariant: 'default' as const,
            disabled: false,
            highlight: true,
            featured: true
        },
        {
            title: '📊 InsightsIQ',
            description: 'Real-time analytics & reporting',
            icon: Database,
            href: '/insights',
            badge: 'Coming Soon',
            badgeVariant: 'outline' as const,
            disabled: true,
            highlight: true
        },
        {
            title: '✅ ApprovalsIQ',
            description: 'Universal approval workflows',
            icon: CheckCircle,
            href: '/approvals',
            badge: 'Future',
            badgeVariant: 'secondary' as const,
            disabled: true,
            highlight: true
        },
        {
            title: '🛡️ PolicyIQ',
            description: 'Compliance & governance automation',
            icon: Shield,
            href: '/policy',
            badge: 'Future',
            badgeVariant: 'secondary' as const,
            disabled: true,
            highlight: true
        }
    ];

    // Domain-specific IQs
    const domainIQs = [
        {
            title: '₹ FinanceIQ',
            description: 'Financial intelligence & automation',
            icon: TrendingUp,
            href: '/finance',
            badge: 'Active',
            badgeVariant: 'default' as const,
            subModules: [
                { name: 'CapExIQ', status: 'active' as const, href: '/finance/capex' },
                { name: 'OpExIQ', status: 'coming' as const }
            ]
        },
        {
            title: '🛠️ FieldIQ',
            description: 'Field operations & engineering intelligence',
            icon: Wrench,
            href: '/field',
            badge: 'In Development',
            badgeVariant: 'outline' as const,
            disabled: true
        }
    ];

    // Get rich quick actions for the main IQ Hub
    const quickActions = getQuickActionsForIQ('hub');

    const handleCardClick = (href: string, disabled?: boolean) => {
        if (!disabled) {
            router.push(href);
        }
    };

    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder="Ask me: Show CapEx approvals, budget analysis, or any business question..."
        >
            <HeaderV2
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
            />

            <div className="px-4 py-4 space-y-6 max-w-7xl mx-auto">
                {/* Hero Section */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center gap-2 mb-3">
                        <Sparkles className="h-5 w-5 text-primary" />
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                            SynteraIQ Platform
                        </h1>
                        <Sparkles className="h-5 w-5 text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
                        Intelligent automation across your enterprise • Knowledge-driven decisions • Real-time insights
                    </p>
                </div>

                {/* Platform IQs - Foundational */}
                <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <div className="flex items-center gap-2">
                            <Brain className="h-4 w-4 text-primary" />
                            <h2 className="text-lg font-semibold text-foreground">Platform Intelligence</h2>
                        </div>
                        <span className="text-xs text-muted-foreground hidden md:inline">Cross-domain AI capabilities</span>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {platformIQs.map((module, idx) => (
                            <ModuleCard
                                key={idx}
                                title={module.title}
                                description={module.description}
                                badge={module.badge}
                                badgeVariant={module.badgeVariant}
                                disabled={module.disabled}
                                highlight={true}
                                compact={true}
                                onClick={() => handleCardClick(module.href, module.disabled)}
                            />
                        ))}
                    </div>
                </div>

                {/* Domain IQs */}
                <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <div className="flex items-center gap-2">
                            <Layers className="h-4 w-4 text-primary" />
                            <h2 className="text-lg font-semibold text-foreground">Domain Intelligence</h2>
                        </div>
                        <span className="text-xs text-muted-foreground hidden md:inline">Industry-specific solutions</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {domainIQs.map((module, idx) => (
                            <ModuleCard
                                key={idx}
                                title={module.title}
                                description={module.description}
                                badge={module.badge}
                                badgeVariant={module.badgeVariant}
                                disabled={module.disabled}
                                compact={true}
                                subModules={module.subModules}
                                onClick={() => {
                                    if (module.subModules && module.subModules[0]?.href) {
                                        router.push(module.subModules[0].href);
                                    } else {
                                        handleCardClick(module.href, module.disabled);
                                    }
                                }}
                                onSubModuleClick={(href) => router.push(href)}
                            />
                    ))}
                    </div>
                </div>
            </div>
        </IQPanelView>
    );
}