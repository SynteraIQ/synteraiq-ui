'use client';

import { useState } from 'react';
import {
  Header,
  IQPanelView,
  IQPanel,
  IQPanelViewType,
  useIqPanel,
  Button,
  Card,
  Badge
} from '@synteraiq/design-system';
import {
  DollarSign,
  MessageSquare,
  TrendingUp,
  Building2,
  AlertCircle,
  PieChart,
  BarChart3,
  FileText,
  ChevronRight
} from 'lucide-react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQsProvider } from '@/src/providers/IQsContext';
import { BudgetChat } from '@/src/features/budget/ui/BudgetChat';
import { BudgetOverviewCard } from '@/src/features/budget/ui/BudgetOverviewCard';
import { useFetchBudgetOverview } from '@/src/features/budget/api/use-fetch-budget-overview';
import { useFetchBudgetAlerts } from '@/src/features/budget/api/use-fetch-budget-insights';
import { useFetchDepartmentBudgets } from '@/src/features/budget/api/use-fetch-budget-departments';

// Budget Home View
const BudgetHomeView = () => {
  const { updateActiveView } = useIqPanel();
  const overviewQuery = useFetchBudgetOverview();
  const alertsQuery = useFetchBudgetAlerts();
  const departmentsQuery = useFetchDepartmentBudgets();

  const modules = [
    {
      id: 'chat',
      title: 'Budget Assistant',
      description: 'Ask questions about your budget',
      icon: MessageSquare,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      action: () => updateActiveView('budget-chat')
    },
    {
      id: 'overview',
      title: 'Budget Overview',
      description: 'View current budget status and allocation',
      icon: PieChart,
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      action: () => updateActiveView('budget-overview')
    },
    {
      id: 'departments',
      title: 'Department Budgets',
      description: 'Analyze department-wise spending',
      icon: Building2,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      action: () => updateActiveView('department-budgets')
    },
    {
      id: 'trends',
      title: 'Spending Trends',
      description: 'Track historical spending patterns',
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20',
      action: () => updateActiveView('budget-trends')
    },
    {
      id: 'alerts',
      title: 'Budget Alerts',
      description: 'View warnings and notifications',
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      badge: alertsQuery.data?.total_alerts,
      action: () => updateActiveView('budget-alerts')
    },
    {
      id: 'reports',
      title: 'Budget Reports',
      description: 'Generate and export budget reports',
      icon: FileText,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50 dark:bg-indigo-900/20',
      action: () => updateActiveView('budget-reports')
    }
  ];

  return (
    <IQPanelView
      inputPlaceholder="Ask about budget, spending, allocations..."
      className="flex flex-col"
    >
      <Header
        title="Budget IQ"
        description="Intelligent budget management and insights"
        icon={<DollarSign className="h-4 w-4 text-primary" />}
      />

      <div className="px-4 py-1 space-y-4 max-w-7xl mx-auto w-full">
        {/* Quick Stats */}
        {overviewQuery.data && (
          <BudgetOverviewCard
            data={overviewQuery.data}
            compact
          />
        )}

        {/* Alert Banner */}
        {alertsQuery.data?.alerts && alertsQuery.data.alerts.length > 0 && (
          <Card className="p-3 border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <span className="text-sm font-medium">
                  {alertsQuery.data.total_alerts} Budget Alert{alertsQuery.data.total_alerts !== 1 ? 's' : ''}
                </span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => updateActiveView('budget-alerts')}
              >
                View All
                <ChevronRight className="h-3 w-3 ml-1" />
              </Button>
            </div>
          </Card>
        )}

        {/* Module Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {modules.map(module => {
            const Icon = module.icon;
            return (
              <Card
                key={module.id}
                className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={module.action}
              >
                <div className="flex items-start gap-3">
                  <div className={cn('p-2 rounded-lg', module.bgColor)}>
                    <Icon className={cn('h-4 w-4', module.color)} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold">{module.title}</h3>
                      {module.badge && (
                        <Badge variant="destructive" className="text-xs px-1">
                          {module.badge}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {module.description}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3">Quick Actions</h3>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => updateActiveView('budget-chat')}
            >
              <MessageSquare className="h-3 w-3 mr-1" />
              Ask Assistant
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => updateActiveView('budget-overview')}
            >
              <BarChart3 className="h-3 w-3 mr-1" />
              View Analytics
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => updateActiveView('budget-reports')}
            >
              <FileText className="h-3 w-3 mr-1" />
              Export Report
            </Button>
          </div>
        </Card>
      </div>
    </IQPanelView>
  );
};

// Budget Chat View
const BudgetChatView = () => {
  const { updateActiveView } = useIqPanel();

  const handleActionClick = (action: string, payload?: any) => {
    switch (action) {
      case 'viewBudgetDetails':
      case 'viewOverview':
        updateActiveView('budget-overview');
        break;
      case 'viewDepartments':
      case 'viewAllDepartments':
        updateActiveView('department-budgets');
        break;
      case 'viewTrends':
      case 'viewTrendChart':
        updateActiveView('budget-trends');
        break;
      case 'viewAlerts':
        updateActiveView('budget-alerts');
        break;
      case 'generateReport':
        updateActiveView('budget-reports');
        break;
      default:
        console.log('Unhandled action:', action, payload);
    }
  };

  return (
    <IQPanelView
      inputPlaceholder="Ask about budget, spending, trends..."
      className="flex flex-col h-full"
    >
      <Header
        backButton
        onBack={() => updateActiveView('budget-home')}
        title="Budget Assistant"
        description="Get instant insights about your budget"
        icon={<MessageSquare className="h-4 w-4 text-primary" />}
      />

      <div className="flex-1 px-4 py-1">
        <BudgetChat
          className="h-full max-h-[calc(100vh-200px)]"
          onActionClick={handleActionClick}
        />
      </div>
    </IQPanelView>
  );
};

// Budget Overview View
const BudgetOverviewView = () => {
  const { updateActiveView } = useIqPanel();
  const overviewQuery = useFetchBudgetOverview();

  return (
    <IQPanelView
      inputPlaceholder="Ask about budget allocation, utilization..."
      className="flex flex-col"
    >
      <Header
        backButton
        onBack={() => updateActiveView('budget-home')}
        title="Budget Overview"
        description="Current budget status and allocation"
        icon={<PieChart className="h-4 w-4 text-primary" />}
      />

      <div className="px-4 py-1 space-y-4 max-w-4xl mx-auto w-full">
        {overviewQuery.isLoading ? (
          <Card className="p-8">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          </Card>
        ) : overviewQuery.data ? (
          <>
            <BudgetOverviewCard data={overviewQuery.data} />

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateActiveView('department-budgets')}
              >
                View Departments
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateActiveView('budget-trends')}
              >
                View Trends
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateActiveView('budget-reports')}
              >
                Generate Report
              </Button>
            </div>
          </>
        ) : (
          <Card className="p-8">
            <p className="text-center text-muted-foreground">
              Unable to load budget data
            </p>
          </Card>
        )}
      </div>
    </IQPanelView>
  );
};

// Placeholder views for other sections
const DepartmentBudgetsView = () => {
  const { updateActiveView } = useIqPanel();

  return (
    <IQPanelView
      inputPlaceholder="Ask about department budgets..."
      className="flex flex-col"
    >
      <Header
        backButton
        onBack={() => updateActiveView('budget-home')}
        title="Department Budgets"
        description="Analyze department-wise budget allocation"
        icon={<Building2 className="h-4 w-4 text-primary" />}
      />

      <div className="px-4 py-1">
        <Card className="p-8">
          <p className="text-center text-muted-foreground">
            Department budgets view coming soon...
          </p>
        </Card>
      </div>
    </IQPanelView>
  );
};

const BudgetTrendsView = () => {
  const { updateActiveView } = useIqPanel();

  return (
    <IQPanelView
      inputPlaceholder="Ask about spending trends..."
      className="flex flex-col"
    >
      <Header
        backButton
        onBack={() => updateActiveView('budget-home')}
        title="Spending Trends"
        description="Track historical spending patterns"
        icon={<TrendingUp className="h-4 w-4 text-primary" />}
      />

      <div className="px-4 py-1">
        <Card className="p-8">
          <p className="text-center text-muted-foreground">
            Spending trends view coming soon...
          </p>
        </Card>
      </div>
    </IQPanelView>
  );
};

const BudgetAlertsView = () => {
  const { updateActiveView } = useIqPanel();
  const alertsQuery = useFetchBudgetAlerts();

  return (
    <IQPanelView
      inputPlaceholder="Ask about budget alerts..."
      className="flex flex-col"
    >
      <Header
        backButton
        onBack={() => updateActiveView('budget-home')}
        title="Budget Alerts"
        description="View warnings and critical notifications"
        icon={<AlertCircle className="h-4 w-4 text-primary" />}
      />

      <div className="px-4 py-1 space-y-3 max-w-4xl mx-auto w-full">
        {alertsQuery.data?.alerts?.map((alert, idx) => (
          <Card key={idx} className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className={cn(
                'h-4 w-4',
                alert.severity === 'high' ? 'text-destructive' :
                alert.severity === 'medium' ? 'text-yellow-600' :
                'text-blue-600'
              )} />
              <div className="flex-1">
                <Badge
                  variant={
                    alert.severity === 'high' ? 'destructive' :
                    alert.severity === 'medium' ? 'warning' :
                    'default'
                  }
                  className="text-xs mb-1"
                >
                  {alert.severity}
                </Badge>
                <p className="text-sm">{alert.message}</p>
              </div>
            </div>
          </Card>
        ))}

        {(!alertsQuery.data?.alerts || alertsQuery.data.alerts.length === 0) && (
          <Card className="p-8">
            <p className="text-center text-muted-foreground">
              No budget alerts at this time
            </p>
          </Card>
        )}
      </div>
    </IQPanelView>
  );
};

// Import cn utility
import { cn } from '@synteraiq/design-system';

// Main Page Component
export default function BudgetIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'budget-home',
      mainComponent: <BudgetHomeView />
    },
    {
      id: 'budget-chat',
      mainComponent: <BudgetChatView />
    },
    {
      id: 'budget-overview',
      mainComponent: <BudgetOverviewView />
    },
    {
      id: 'department-budgets',
      mainComponent: <DepartmentBudgetsView />
    },
    {
      id: 'budget-trends',
      mainComponent: <BudgetTrendsView />
    },
    {
      id: 'budget-alerts',
      mainComponent: <BudgetAlertsView />
    }
  ];

  return (
    <IQPanelWrapper>
      <IQsProvider>
        <IQPanel views={views} />
      </IQsProvider>
    </IQPanelWrapper>
  );
}