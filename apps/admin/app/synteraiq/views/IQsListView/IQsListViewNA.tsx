'use client';

import { HeaderV2, IQPanelView, Card, MetricCard, ModuleCard } from '@synteraiq/design-system';
import { TrendingUp, Wrench, BookOpen, Database, CheckCircle, Layers, Sparkles, Link, Brain, Shield, Zap, Rocket, Target, Globe, Users, BarChart3, Lightbulb, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

export const IQsListViewNA = () => {
    const router = useRouter();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

    // Platform IQs - Foundational modules that work across all domains (North American focus)
    const platformIQs = [
        {
            title: '🧠 KnowledgeIQ',
            description: 'AI-powered knowledge management & intelligent insights',
            icon: BookOpen,
            href: '/knowledge',
            badge: 'Active',
            badgeVariant: 'default' as const,
            disabled: false,
            highlight: true,
            featured: true,
            innovation: 'Powered by advanced machine learning'
        },
        {
            title: '📊 AnalyticsIQ',
            description: 'Real-time data analytics & predictive intelligence',
            icon: BarChart3,
            href: '/analytics',
            badge: 'Coming Soon',
            badgeVariant: 'secondary' as const,
            disabled: true,
            highlight: true,
            innovation: 'Next-gen predictive analytics'
        },
        {
            title: '✅ WorkflowIQ',
            description: 'Intelligent workflow automation & process optimization',
            icon: CheckCircle,
            href: '/workflow',
            badge: 'Coming Soon',
            badgeVariant: 'secondary' as const,
            disabled: true,
            highlight: true,
            innovation: 'Smart process automation'
        },
        {
            title: '🛡️ ComplianceIQ',
            description: 'Regulatory compliance & governance intelligence',
            icon: Shield,
            href: '/compliance',
            badge: 'Planned',
            badgeVariant: 'secondary' as const,
            disabled: true,
            highlight: true,
            innovation: 'AI-driven compliance monitoring'
        }
    ];

    // Domain-specific IQs - North American industry focus
    const domainIQs = [
        {
            title: '💼 EnterpriseIQ',
            description: 'Enterprise-grade business intelligence & automation',
            icon: TrendingUp,
            href: '/finance',
            badge: 'Active',
            badgeVariant: 'default' as const,
            innovation: 'Enterprise-class analytics',
            subModules: [
                { name: 'CapExIQ', status: 'active' as const, href: '/finance/capex' },
                { name: 'OpExIQ', status: 'coming' as const },
                { name: 'RevenueIQ', status: 'coming' as const }
            ]
        },
        {
            title: '🚀 InnovationIQ',
            description: 'R&D intelligence & innovation management',
            icon: Rocket,
            href: '/innovation',
            badge: 'Beta',
            badgeVariant: 'outline' as const,
            disabled: false,
            innovation: 'Advanced innovation engine'
        },
        {
            title: '🎯 OperationsIQ',
            description: 'Operations excellence & performance optimization',
            icon: Target,
            href: '/operations',
            badge: 'In Development',
            badgeVariant: 'outline' as const,
            disabled: true,
            innovation: 'Process optimization AI'
        },
        {
            title: '🌟 CustomerIQ',
            description: 'Customer intelligence & experience optimization',
            icon: Users,
            href: '/customer',
            badge: 'Planned',
            badgeVariant: 'secondary' as const,
            disabled: true,
            innovation: 'Customer-centric AI insights'
        }
    ];

    // Get rich quick actions for the main IQ Hub
    // Get rich quick actions for the main IQ Hub filtered by permissions
    const quickActions = useFilteredQuickActions('hub');

    const handleCardClick = (href: string, disabled?: boolean) => {
        if (!disabled) {
            router.push(href);
        }
    };

    return (
        <IQPanelView
            quickActions={quickActions}      inputPlaceholder="Ask SynteraIQ: Show CapEx analytics, performance metrics, or any business question..."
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
                        SynteraIQ
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Enterprise AI Agentic Workflow
                    </p>
                </div>


                {/* Platform IQs */}
                <div className="space-y-3">
                    <h2 className="text-sm font-medium text-foreground">Core Platform</h2>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {platformIQs.map((module, idx) => (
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
                                            {module.title.replace(/[📚📊✅🛡️]/g, '').trim()}
                                        </h3>
                                        <p className="text-xs text-muted-foreground line-clamp-2">
                                            {module.description}
                                        </p>
                                        {module.badge && (
                                            <span className={`inline-block mt-2 text-xs ${
                                                module.badge === 'Active' ? 'text-green-600' :
                                                module.badge === 'Beta' ? 'text-blue-600' :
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

                {/* Domain IQs */}
                <div className="space-y-3">
                    <h2 className="text-sm font-medium text-foreground">Industry Solutions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {domainIQs.map((module, idx) => (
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
                                            {module.title.replace(/[💼🚀🎯🌟]/g, '').trim()}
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
                                            module.badge === 'Beta' ? 'text-blue-600' :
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