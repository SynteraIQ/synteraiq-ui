import { HeaderV2, IQPanelView, Card, MetricCard, ModuleCard } from '@synteraiq/design-system';
import { TrendingUp, Wrench, BookOpen, Database, CheckCircle, Layers, Sparkles, Link, Brain, Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

export const IQsListView = () => {
    const router = useRouter();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

    // Platform Chanakya - Foundational modules that work across all domains
    const platformChanakya = [
        {
            title: '📚 ज्ञान Chanakya',
            englishTitle: 'Knowledge Chanakya',
            description: 'AI-powered knowledge management & strategic insights inspired by ancient wisdom',
            icon: BookOpen,
            href: '/knowledge',
            badge: 'Beta',
            badgeVariant: 'default' as const,
            disabled: false,
            highlight: true,
            featured: true,
            wisdom: 'Knowledge is the source of all power'
        },
        {
            title: '📊 दृष्टि Chanakya',
            englishTitle: 'Insights Chanakya',
            description: 'Real-time analytics & strategic reporting with intelligent foresight',
            icon: Database,
            href: '/insights',
            badge: 'Coming Soon',
            badgeVariant: 'outline' as const,
            disabled: true,
            highlight: true,
            wisdom: 'He who sees the future rules the present'
        },
        {
            title: '✅ निर्णय Chanakya',
            englishTitle: 'Decision Chanakya',
            description: 'Universal approval workflows with intelligent decision automation',
            icon: CheckCircle,
            href: '/approvals',
            badge: 'Future',
            badgeVariant: 'secondary' as const,
            disabled: true,
            highlight: true,
            wisdom: 'The wise make decisions swiftly'
        },
        {
            title: '🛡️ नीति Chanakya',
            englishTitle: 'Policy Chanakya',
            description: 'Compliance & governance automation guided by strategic principles',
            icon: Shield,
            href: '/policy',
            badge: 'Future',
            badgeVariant: 'secondary' as const,
            disabled: true,
            highlight: true,
            wisdom: 'Good governance is the foundation of prosperity'
        }
    ];

    // Domain-specific Chanakya - Industry expertise modules
    const domainChanakya = [
        {
            title: '₹ वित्त Chanakya',
            englishTitle: 'Finance Chanakya',
            description: 'Financial intelligence & strategic automation for wealth management',
            icon: TrendingUp,
            href: '/finance',
            badge: 'Active',
            badgeVariant: 'default' as const,
            wisdom: 'Wealth is the foundation of dharma',
            subModules: [
                { name: 'CapEx Chanakya', status: 'active' as const, href: '/finance/capex' },
                { name: 'OpEx Chanakya', status: 'coming' as const }
            ]
        },
        {
            title: '🛠️ क्षेत्र Chanakya',
            englishTitle: 'Field Chanakya',
            description: 'Field operations & strategic intelligence for operational excellence',
            icon: Wrench,
            href: '/field',
            badge: 'In Development',
            badgeVariant: 'outline' as const,
            disabled: true,
            wisdom: 'Victory in the field requires wisdom in planning'
        }
    ];

    // Get rich quick actions for the main IQ Hub filtered by permissions
    const quickActions = useFilteredQuickActions('hub');

    const handleCardClick = (href: string, disabled?: boolean) => {
        if (!disabled) {
            router.push(href);
        }
    };

    return (
        <IQPanelView
            quickActions={quickActions}      inputPlaceholder="Ask Chanakya: Show CapEx approvals, budget analysis, or any strategic question..."
        >
            <HeaderV2
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
            />

            <div className="px-6 py-8 space-y-8 max-w-6xl mx-auto">
                {/* Hero Section - Minimal */}
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-semibold text-foreground mb-2">
                        चाणक्य
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Strategic Intelligence Platform
                    </p>
                </div>


                {/* Platform Chanakya */}
                <div className="space-y-3">
                    <h2 className="text-sm font-medium text-foreground">Core Platform</h2>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {platformChanakya.map((module, idx) => (
                            <div
                                key={idx}
                                className={`group rounded-lg border border-border bg-card p-4 hover:shadow-sm transition-all cursor-pointer ${
                                    module.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary/50'
                                }`}
                                onClick={() => handleCardClick(module.href, module.disabled)}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                                        <module.icon className="h-4 w-4 text-primary" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-sm font-medium text-foreground mb-1">
                                            {module.englishTitle || module.title}
                                        </h3>
                                        <p className="text-xs text-muted-foreground line-clamp-2">
                                            {module.description}
                                        </p>
                                        {module.badge && (
                                            <span className={`inline-block mt-2 text-xs ${
                                                module.badge === 'Beta' ? 'text-green-600' :
                                                module.badge === 'Coming Soon' ? 'text-blue-600' :
                                                'text-muted-foreground'
                                            }`}>
                                                {module.badge}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Domain Chanakya */}
                <div className="space-y-3">
                    <h2 className="text-sm font-medium text-foreground">Industry Solutions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {domainChanakya.map((module, idx) => (
                            <div
                                key={idx}
                                className={`group rounded-lg border border-border bg-card p-4 hover:shadow-sm transition-all cursor-pointer ${
                                    module.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary/50'
                                }`}
                                onClick={() => {
                                    if (module.subModules && module.subModules[0]?.href) {
                                        router.push(module.subModules[0].href);
                                    } else {
                                        handleCardClick(module.href, module.disabled);
                                    }
                                }}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                                        <module.icon className="h-4 w-4 text-primary" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-sm font-medium text-foreground mb-1">
                                            {module.englishTitle || module.title}
                                        </h3>
                                        <p className="text-xs text-muted-foreground mb-2">
                                            {module.description}
                                        </p>
                                        
                                        {/* Sub-modules */}
                                        {module.subModules && (
                                            <div className="flex gap-2 flex-wrap">
                                                {module.subModules.map((sub, idx) => (
                                                    <span
                                                        key={idx}
                                                        className={`text-xs px-2 py-1 rounded ${
                                                            sub.status === 'active' 
                                                                ? 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400'
                                                                : 'bg-muted text-muted-foreground'
                                                        }`}
                                                    >
                                                        {sub.name}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                        
                                        <span className={`inline-block mt-2 text-xs ${
                                            module.badge === 'Active' ? 'text-green-600' :
                                            'text-muted-foreground'
                                        }`}>
                                            {module.badge}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </IQPanelView>
    );
}