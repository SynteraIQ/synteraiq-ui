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
            title: '✅ Approvals IQ',
            description: 'Universal approval workflows',
            icon: CheckCircle,
            href: '/approvals',
            badge: 'Future',
            badgeVariant: 'secondary' as const,
            disabled: true,
            highlight: true
        },
        {
            title: '📚 Knowledge IQ',
            description: 'Centralized knowledge base',
            icon: BookOpen,
            href: '/knowledge',
            badge: 'Future',
            badgeVariant: 'secondary' as const,
            disabled: true,
            highlight: true
        },
        {
            title: '📊 Insights IQ',
            description: 'Real-time analytics',
            icon: Database,
            href: '/insights',
            badge: 'Future',
            badgeVariant: 'secondary' as const,
            disabled: true,
            highlight: true
        },
        {
            title: '🛡️ Policy IQ',
            description: 'Compliance automation',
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
            title: '₹ Finance IQ',
            description: 'Financial intelligence & automation',
            icon: TrendingUp,
            href: '/finance',
            badge: 'Active',
            badgeVariant: 'default' as const,
            subModules: [
                { name: 'CapEx IQ', status: 'active' as const, href: '/finance/capex' },
                { name: 'OpEx IQ', status: 'coming' as const }
            ]
        },
        {
            title: '🛠️ Engineering IQ',
            description: 'Field engineering intelligence',
            icon: Wrench,
            href: '/engineering',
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

            <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
                {/* Hero Section */}
                <div className="text-center mb-2">
                    <h1 className="text-xl font-semibold text-foreground mb-1">
                        Unified AI Platform
                    </h1>
                    <p className="text-xs text-muted-foreground">
                        Simplifying capital approvals, accelerating investment decisions
                    </p>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <MetricCard
                        title="Active Modules"
                        value="1"
                        icon={Layers}
                        subtitle="Finance IQ"
                        color="success"
                    />
                    <MetricCard
                        title="Coming Soon"
                        value="4"
                        icon={Sparkles}
                        subtitle="In Development"
                        color="info"
                    />
                    <MetricCard
                        title="Data Sources"
                        value="12+"
                        icon={Link}
                        subtitle="Ready to Connect"
                        color="default"
                    />
                    <MetricCard
                        title="AI Insights"
                        value="∞"
                        icon={Brain}
                        subtitle="Unlimited Potential"
                        color="default"
                    />
                </div>

                {/* Platform IQs - Foundational */}
                <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                        <h2 className="text-base font-semibold text-foreground">Platform Intelligence</h2>
                        <span className="text-xs text-muted-foreground hidden md:inline">• Cross-domain foundation</span>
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
                <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                        <h2 className="text-base font-semibold text-foreground">Domain Intelligence</h2>
                        <span className="text-xs text-muted-foreground hidden md:inline">• Specialized solutions</span>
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