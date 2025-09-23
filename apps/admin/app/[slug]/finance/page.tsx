'use client';

import { HeaderV2, IQPanel, IQPanelView, IQPanelViewType, Card, Badge } from '@synteraiq/design-system';
import { TrendingUp, Calculator, BarChart3, DollarSign } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

const FinanceIQView = () => {
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  const financeModules = [
    {
      id: 'capex',
      title: 'CapEx IQ',
      description: 'Simplifying capital approvals, accelerating investment decisions.',
      icon: <TrendingUp className="h-5 w-5 text-primary" />,
      href: '/finance/capex',
      metrics: {
        active: 'Active',
        label: 'Available Now'
      }
    },
    {
      id: 'opex',
      title: 'OpEx IQ',
      description: 'Streamlining operational spend with speed and control.',
      icon: <Calculator className="h-5 w-5 text-primary" />,
      href: '/finance/opex',
      metrics: {
        active: 'Coming Soon',
        label: 'Module Status'
      },
      disabled: true
    }
  ];

  const handleModuleClick = (href: string, disabled?: boolean) => {
    if (!disabled) {
      router.push(href);
    }
  };

  return (
    <IQPanelView
      inputPlaceholder="Ask about financial data, budgets, or expenditures..."
      quickActions={[
        { 
          id: 'view-capex', 
          label: '📊 View CapEx', 
          href: '/finance/capex'
        },
        {
          id: 'financial-overview',
          label: '💰 Financial Overview',
          userPrompt: 'Show me the current financial overview across all departments'
        }
      ]}
    >
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
      />

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {financeModules.map((module) => (
            <Card
              key={module.id}
              className={`p-6 hover:shadow-lg transition-shadow cursor-pointer ${
                module.disabled ? 'opacity-60 cursor-not-allowed' : ''
              }`}
              onClick={() => handleModuleClick(module.href, module.disabled)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  {module.icon}
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">
                    {module.metrics.active}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {module.metrics.label}
                  </p>
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">{module.title}</h3>
              <p className="text-sm text-muted-foreground">
                {module.description}
              </p>
            </Card>
          ))}
        </div>

        <Card className="mt-6 p-6 bg-gradient-to-r from-primary/5 to-primary/10 opacity-60">
          <div className="flex items-center gap-3 mb-4">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Finance Insights</h3>
            <Badge variant="outline" className="ml-auto">Coming Soon</Badge>
          </div>
          <div className="text-center py-6">
            <p className="text-muted-foreground mb-2">Real-time financial analytics</p>
            <p className="text-sm text-muted-foreground">
              Budget tracking • Cost optimization • Performance metrics
            </p>
          </div>
        </Card>
      </div>
    </IQPanelView>
  );
};

export default function FinanceIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'finance-overview',
      mainComponent: <FinanceIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}