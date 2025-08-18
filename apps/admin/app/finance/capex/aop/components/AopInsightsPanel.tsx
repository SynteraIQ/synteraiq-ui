'use client';

import React from 'react';
import { 
  Card,
  Badge,
  Progress
} from '@synteraiq/design-system';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign,
  Users,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Target
} from 'lucide-react';

interface AopInsightsPanelProps {
  snapshot?: any;
  sessionId?: string;
}

export const AopInsightsPanel: React.FC<AopInsightsPanelProps> = ({ 
  snapshot,
  sessionId 
}) => {
  // Mock insights data
  const insights = {
    totalBudget: '₹7.5Cr',
    utilized: '₹3.4Cr',
    utilizationRate: 45,
    timeElapsed: 42,
    departments: 12,
    onTrack: 8,
    atRisk: 2,
    delayed: 2,
    quarterlyTrend: [
      { quarter: 'Q1', budget: '₹1.8Cr', spent: '₹0.8Cr', percentage: 44 },
      { quarter: 'Q2', budget: '₹2.1Cr', spent: '₹0Cr', percentage: 0 },
      { quarter: 'Q3', budget: '₹1.9Cr', spent: '₹0Cr', percentage: 0 },
      { quarter: 'Q4', budget: '₹1.7Cr', spent: '₹0Cr', percentage: 0 }
    ],
    topDepartments: [
      { name: 'IT', budget: '₹2.5Cr', utilization: 36 },
      { name: 'Security', budget: '₹1.8Cr', utilization: 55 },
      { name: 'Facilities', budget: '₹1.2Cr', utilization: 42 },
      { name: 'Marketing', budget: '₹1.0Cr', utilization: 28 },
      { name: 'Operations', budget: '₹1.0Cr', utilization: 50 }
    ],
    recentActivities: [
      { type: 'approval', message: 'IT Infrastructure AOP approved', time: '2 hours ago', status: 'success' },
      { type: 'submission', message: 'Marketing Q2 budget submitted', time: '5 hours ago', status: 'pending' },
      { type: 'alert', message: 'Security dept exceeding Q1 budget', time: '1 day ago', status: 'warning' },
      { type: 'update', message: 'Facilities AOP updated', time: '2 days ago', status: 'info' }
    ],
    recommendations: [
      { title: 'Optimize IT spending', description: 'Consider reallocating ₹20L from infrastructure to cloud services', priority: 'high' },
      { title: 'Review marketing budget', description: 'Q2 allocation seems low compared to campaign plans', priority: 'medium' },
      { title: 'Accelerate pending approvals', description: '3 AOPs pending for over a week', priority: 'high' }
    ]
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-50 dark:bg-green-950/30';
      case 'warning': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/30';
      case 'danger': return 'text-red-600 bg-red-50 dark:bg-red-950/30';
      case 'info': return 'text-blue-600 bg-blue-50 dark:bg-blue-950/30';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-800';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'approval': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'submission': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'alert': return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'update': return <Activity className="h-4 w-4 text-blue-600" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Overview Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="h-4 w-4 text-purple-600" />
            <span className="text-xs font-medium text-muted-foreground">Total Budget</span>
          </div>
          <div className="text-lg font-semibold">{insights.totalBudget}</div>
          <div className="text-xs text-muted-foreground mt-1">
            {insights.utilized} utilized
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-blue-600" />
            <span className="text-xs font-medium text-muted-foreground">Utilization</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold">{insights.utilizationRate}%</span>
            <TrendingUp className="h-3 w-3 text-green-600" />
          </div>
          <Progress value={insights.utilizationRate} className="mt-2 h-1" />
        </Card>

        <Card className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="h-4 w-4 text-orange-600" />
            <span className="text-xs font-medium text-muted-foreground">Time Elapsed</span>
          </div>
          <div className="text-lg font-semibold">{insights.timeElapsed}%</div>
          <div className="text-xs text-muted-foreground mt-1">
            of fiscal year
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-4 w-4 text-green-600" />
            <span className="text-xs font-medium text-muted-foreground">Departments</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">{insights.onTrack}</span>
            <span className="text-xs text-muted-foreground">/ {insights.departments}</span>
          </div>
          <div className="text-xs text-green-600 mt-1">on track</div>
        </Card>
      </div>

      {/* Status Summary */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3">AOP Status Summary</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-600" />
              <span className="text-xs">On Track</span>
            </div>
            <span className="text-xs font-medium">{insights.onTrack}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-yellow-600" />
              <span className="text-xs">At Risk</span>
            </div>
            <span className="text-xs font-medium">{insights.atRisk}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-600" />
              <span className="text-xs">Delayed</span>
            </div>
            <span className="text-xs font-medium">{insights.delayed}</span>
          </div>
        </div>
      </Card>

      {/* Quarterly Trend */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          Quarterly Trend
        </h3>
        <div className="space-y-2">
          {insights.quarterlyTrend.map((q) => (
            <div key={q.quarter} className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium">{q.quarter}</span>
                <span className="text-muted-foreground">{q.spent} / {q.budget}</span>
              </div>
              <Progress value={q.percentage} className="h-1.5" />
            </div>
          ))}
        </div>
      </Card>

      {/* Top Departments */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <PieChart className="h-4 w-4" />
          Department Utilization
        </h3>
        <div className="space-y-2">
          {insights.topDepartments.map((dept) => (
            <div key={dept.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1">
                <span className="text-xs font-medium w-16">{dept.name}</span>
                <Progress value={dept.utilization} className="flex-1 h-1.5" />
              </div>
              <span className="text-xs text-muted-foreground ml-2">
                {dept.utilization}%
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent Activities */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3">Recent Activities</h3>
        <div className="space-y-2">
          {insights.recentActivities.map((activity, idx) => (
            <div key={idx} className="flex items-start gap-2">
              {getActivityIcon(activity.type)}
              <div className="flex-1 min-w-0">
                <p className="text-xs truncate">{activity.message}</p>
                <p className="text-xs text-muted-foreground">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* AI Recommendations */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-purple-600" />
          AI Recommendations
        </h3>
        <div className="space-y-2">
          {insights.recommendations.map((rec, idx) => (
            <div key={idx} className="p-2 rounded-lg bg-muted/50">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-xs font-medium">{rec.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {rec.description}
                  </p>
                </div>
                <Badge 
                  variant={rec.priority === 'high' ? 'destructive' : 'secondary'}
                  className="text-xs ml-2"
                >
                  {rec.priority}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Performance Metrics */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3">Performance Metrics</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="flex items-center gap-1 mb-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-muted-foreground">Efficiency</span>
            </div>
            <div className="text-lg font-semibold">92%</div>
          </div>
          <div>
            <div className="flex items-center gap-1 mb-1">
              <Activity className="h-3 w-3 text-blue-600" />
              <span className="text-xs text-muted-foreground">Compliance</span>
            </div>
            <div className="text-lg font-semibold">88%</div>
          </div>
          <div>
            <div className="flex items-center gap-1 mb-1">
              <Target className="h-3 w-3 text-purple-600" />
              <span className="text-xs text-muted-foreground">Accuracy</span>
            </div>
            <div className="text-lg font-semibold">95%</div>
          </div>
          <div>
            <div className="flex items-center gap-1 mb-1">
              <Clock className="h-3 w-3 text-orange-600" />
              <span className="text-xs text-muted-foreground">On-time</span>
            </div>
            <div className="text-lg font-semibold">78%</div>
          </div>
        </div>
      </Card>
    </div>
  );
};