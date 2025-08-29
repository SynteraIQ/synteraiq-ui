import { HeaderV2, IQPanelView, Card, Badge } from '@synteraiq/design-system';
import { TrendingUp, Users, Shield, Wrench, BookOpen, Grid3X3, Database, Workflow } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getQuickActionsForIQ } from '@/src/config/iq-quick-actions';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

// Type definition for IQ module cards
type IQModuleCard = {
    title: string;
    description: string;
    icon: React.ReactNode;
    href: string;
    additionalInfo?: string;
    badge?: string;
    disabled?: boolean;
    highlight?: boolean;
    subModules?: Array<{ 
        name: string; 
        status: 'active' | 'coming';
        href?: string;
    }>;
};

export const IQsListView = () => {
    const router = useRouter();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

    // Flat list of IQ modules
    const iqModules: IQModuleCard[] = [
        {
            title: 'Finance IQ',
            description: 'Comprehensive financial intelligence for faster, smarter decisions.',
            icon: <TrendingUp className="h-5 w-5 text-primary" />,
            href: '/finance',
            badge: 'Active',
            subModules: [
                { name: 'CapEx IQ', status: 'active', href: '/finance/capex' },
                { name: 'OpEx IQ', status: 'coming' }
            ]
        },
        {
            title: 'Engineering IQ',
            description: 'AI Copilot for field engineering and technical operations',
            icon: <Wrench className="h-5 w-5 text-primary" />,
            href: '/engineering',
            additionalInfo: 'Field Support • Equipment Diagnostics • Real-time Assistance',
            badge: 'Coming Soon',
            disabled: true
        },
        {
            title: 'Platform IQ',
            description: 'Cross-cutting infrastructure and platform management intelligence',
            icon: <Workflow className="h-5 w-5 text-primary" />,
            href: '/platform',
            additionalInfo: 'Infrastructure • DevOps • System Health • Performance',
            badge: 'Coming Soon',
            disabled: true
        },
        {
            title: 'HR IQ',
            description: 'Human capital management and talent intelligence',
            icon: <Users className="h-5 w-5 text-primary" />,
            href: '/hr',
            additionalInfo: 'Recruitment • Performance • Learning & Development',
            badge: 'Coming Soon',
            disabled: true
        },
        {
            title: 'Knowledge IQ',
            description: 'Organizational knowledge management and documentation intelligence',
            icon: <BookOpen className="h-5 w-5 text-primary" />,
            href: '/knowledge',
            additionalInfo: 'Document Management • Wiki • Best Practices',
            badge: 'Coming Soon',
            disabled: true
        },
        {
            title: 'Compliance IQ',
            description: 'Regulatory compliance monitoring and risk management',
            icon: <Shield className="h-5 w-5 text-primary" />,
            href: '/compliance',
            additionalInfo: 'Audit • Risk Assessment • Policy Management',
            badge: 'Coming Soon',
            disabled: true
        },
        {
            title: 'Insights IQ',
            description: 'Connect any data source for real-time analytics and business intelligence',
            icon: <Database className="h-5 w-5 text-primary" />,
            href: '/insights',
            additionalInfo: 'Data Connectors • Custom Dashboards • AI Analytics',
            badge: 'Coming Soon',
            disabled: true
        },
        {
            title: 'General IQ',
            description: 'Organization-wide intelligence and executive dashboards',
            icon: <Grid3X3 className="h-5 w-5 text-primary" />,
            href: '/general',
            additionalInfo: 'Executive Summary • Cross-department Analytics • KPI Tracking',
            badge: 'Coming Soon',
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
            inputPlaceholder="Ask me anything or navigate to any IQ module..."
        >
            <HeaderV2
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
            />

            <div className="p-6 space-y-6">
                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="p-4 border-l-4 border-l-primary">
                        <p className="text-xs text-muted-foreground mb-1">Active Modules</p>
                        <p className="text-2xl font-bold">1</p>
                        <p className="text-xs text-green-600 mt-1">Finance IQ</p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs text-muted-foreground mb-1">Coming Soon</p>
                        <p className="text-2xl font-bold">7</p>
                        <p className="text-xs text-muted-foreground mt-1">In Development</p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs text-muted-foreground mb-1">Data Sources</p>
                        <p className="text-2xl font-bold">12+</p>
                        <p className="text-xs text-primary mt-1">Ready to Connect</p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs text-muted-foreground mb-1">AI Insights</p>
                        <p className="text-2xl font-bold">∞</p>
                        <p className="text-xs text-primary mt-1">Unlimited Potential</p>
                    </Card>
                </div>

                {/* Flat IQ Modules Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {iqModules.map((module, idx) => (
                        <Card
                            key={idx}
                            className={`p-6 transition-all cursor-pointer group ${
                                module.disabled 
                                    ? 'opacity-60 hover:opacity-70' 
                                    : 'hover:shadow-lg hover:scale-[1.02]'
                            } ${module.highlight ? 'ring-2 ring-primary/20' : ''}`}
                            onClick={() => handleCardClick(module.href, module.disabled)}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className={`p-3 rounded-lg transition-colors ${
                                    module.disabled 
                                        ? 'bg-muted' 
                                        : 'bg-primary/10 group-hover:bg-primary/20'
                                }`}>
                                    {module.icon}
                                </div>
                                {module.badge && (
                                    <Badge 
                                        variant={
                                            module.badge === 'Active' ? 'default' :
                                            module.badge === 'Beta' ? 'secondary' :
                                            'outline'
                                        }
                                    >
                                        {module.badge}
                                    </Badge>
                                )}
                            </div>
                            
                            <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                                {module.title}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-3">
                                {module.description}
                            </p>
                            
                            <div className="space-y-2">
                                {module.additionalInfo && (
                                    <p className="text-xs text-muted-foreground">
                                        {module.additionalInfo}
                                    </p>
                                )}
                                
                                {module.subModules && (
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {module.subModules.map((sub, subIdx) => (
                                            <Badge
                                                key={subIdx}
                                                variant={sub.status === 'active' ? 'default' : 'outline'}
                                                className={`text-xs ${
                                                    sub.href 
                                                        ? 'cursor-pointer hover:scale-105 transition-transform' 
                                                        : sub.status === 'coming' 
                                                            ? 'opacity-60 cursor-not-allowed' 
                                                            : ''
                                                }`}
                                                onClick={(e) => {
                                                    if (sub.href) {
                                                        e.stopPropagation();
                                                        router.push(sub.href);
                                                    } else if (sub.status === 'coming') {
                                                        e.stopPropagation();
                                                    }
                                                }}
                                            >
                                                {sub.name}
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {module.highlight && (
                                <div className="mt-4 p-3 bg-primary/5 rounded-lg">
                                    <p className="text-xs text-primary font-medium">
                                        🔗 Connect Databases, APIs, Excel, CSV & More
                                    </p>
                                </div>
                            )}
                        </Card>
                    ))}
                </div>

                {/* Vision Section */}
                <Card className="p-6 bg-gradient-to-r from-primary/5 to-primary/10">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="text-center">
                            <p className="text-2xl mb-2">🎯</p>
                            <p className="font-semibold text-sm">Unified</p>
                            <p className="text-xs text-muted-foreground">One platform</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl mb-2">🤖</p>
                            <p className="font-semibold text-sm">Intelligent</p>
                            <p className="text-xs text-muted-foreground">AI-powered</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl mb-2">🚀</p>
                            <p className="font-semibold text-sm">Real-time</p>
                            <p className="text-xs text-muted-foreground">Instant insights</p>
                        </div>
                    </div>
                </Card>
            </div>
        </IQPanelView>
    );
}