'use client';

import React from 'react';
import { Card } from '@synteraiq/design-system';
import { 
  TrendingUp, 
  TrendingDown,
  BarChart3,
  PieChart,
  Target,
  DollarSign,
  Calendar,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';

interface AnalyticsInsightsPanelProps {
  analyticsData: any;
  selectedMetric?: any;
  sessionId: string;
}

export function AnalyticsInsightsPanel({ 
  analyticsData, 
  selectedMetric, 
  sessionId 
}: AnalyticsInsightsPanelProps) {

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'positive': return 'text-green-600 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'warning': return 'text-orange-600 bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800';
      case 'negative': return 'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'neutral': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800';
    }
  };

  const getTopInsights = () => [
    {
      icon: TrendingUp,
      type: 'positive',
      title: 'Strong ROI Performance',
      description: `Average ROI of ${analyticsData.summary.avgROI}% exceeds industry benchmark by 25%`,
      metric: '+18% vs last year',
      action: 'Continue current investment strategy'
    },
    {
      icon: Target,
      type: 'positive', 
      title: 'Budget Discipline',
      description: `Operating ${Math.abs(analyticsData.summary.variance)}% under budget with healthy reserves`,
      metric: `₹${(150 - 127.5).toFixed(1)}Cr remaining`,
      action: 'Consider accelerating high-ROI projects'
    },
    {
      icon: PieChart,
      type: 'neutral',
      title: 'Category Distribution',
      description: 'Technology investments leading spend at 35.4% allocation',
      metric: '₹45.2Cr invested',
      action: 'Monitor for over-concentration risk'
    },
    {
      icon: AlertTriangle,
      type: 'warning',
      title: 'High Utilizers',
      description: 'Manufacturing at 94% budget utilization - monitor for overruns',
      metric: '₹18.7Cr of ₹20Cr',
      action: 'Review upcoming commitments'
    },
    {
      icon: Calendar,
      type: 'neutral',
      title: 'Q4 Forecast',
      description: `Predicted ₹${analyticsData.forecasts.q4.predicted}Cr spend with ${analyticsData.forecasts.q4.confidence}% confidence`,
      metric: 'Well within budget',
      action: 'Plan for year-end acceleration'
    },
    {
      icon: Zap,
      type: 'positive',
      title: 'Efficiency Gains',
      description: 'Technology ROI at 165% driving overall performance',
      metric: '40% above target',
      action: 'Scale successful initiatives'
    }
  ];

  const getDepartmentTrends = () => {
    return analyticsData.departments.map((dept: any) => ({
      name: dept.name,
      trend: dept.roi > 140 ? 'up' : dept.roi < 110 ? 'down' : 'stable',
      roi: dept.roi,
      utilization: dept.utilization,
      risk: dept.utilization > 90 ? 'high' : dept.utilization < 75 ? 'low' : 'medium'
    }));
  };

  const getKeyMetrics = () => [
    {
      label: 'Budget Health',
      value: `${analyticsData.summary.utilization}%`,
      trend: 'stable',
      description: 'Utilization rate'
    },
    {
      label: 'ROI Trend',
      value: `${analyticsData.summary.avgROI}%`,
      trend: 'up',
      description: 'Average return'
    },
    {
      label: 'Projects',
      value: analyticsData.summary.projects,
      trend: 'up',
      description: 'Active investments'
    },
    {
      label: 'Variance',
      value: `${Math.abs(analyticsData.summary.variance)}%`,
      trend: 'stable',
      description: 'Under budget'
    }
  ];

  return (
    <div className="h-full overflow-y-auto space-y-4 p-4">
      {/* Key Metrics Overview */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          Key Performance Indicators
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {getKeyMetrics().map((metric, idx) => (
            <div key={idx} className="p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{metric.label}</span>
                {metric.trend === 'up' ? (
                  <TrendingUp className="h-3 w-3 text-green-600" />
                ) : metric.trend === 'down' ? (
                  <TrendingDown className="h-3 w-3 text-red-600" />
                ) : (
                  <div className="h-3 w-3 rounded-full bg-blue-600" />
                )}
              </div>
              <div className="text-lg font-bold text-foreground mt-1">{metric.value}</div>
              <div className="text-xs text-muted-foreground">{metric.description}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Top Insights */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Target className="h-4 w-4 text-primary" />
          Strategic Insights
        </h3>
        <div className="space-y-3">
          {getTopInsights().slice(0, 4).map((insight, idx) => {
            const Icon = insight.icon;
            return (
              <div key={idx} className={`p-3 rounded-lg border ${getInsightColor(insight.type)}`}>
                <div className="flex items-start gap-3">
                  <Icon className="h-4 w-4 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium">{insight.title}</h4>
                    <p className="text-xs mt-1 opacity-90">{insight.description}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs font-medium">{insight.metric}</span>
                      <span className="text-xs opacity-75">{insight.action}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Department Analysis */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          Department Analysis
        </h3>
        <div className="space-y-2">
          {getDepartmentTrends().slice(0, 6).map((dept: any, idx: number) => (
            <div key={idx} className="flex items-center justify-between p-2 rounded hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${
                  dept.risk === 'high' ? 'bg-red-500' : 
                  dept.risk === 'low' ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
                <span className="text-sm font-medium">{dept.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{dept.utilization}%</span>
                <div className="flex items-center gap-1">
                  {dept.trend === 'up' ? (
                    <TrendingUp className="h-3 w-3 text-green-600" />
                  ) : dept.trend === 'down' ? (
                    <TrendingDown className="h-3 w-3 text-red-600" />
                  ) : (
                    <div className="h-3 w-3 rounded-full bg-blue-400" />
                  )}
                  <span className={`text-xs font-medium ${
                    dept.roi > 140 ? 'text-green-600' : 
                    dept.roi < 110 ? 'text-red-600' : 'text-blue-600'
                  }`}>
                    {dept.roi}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Spending Categories */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <PieChart className="h-4 w-4 text-primary" />
          Category Breakdown
        </h3>
        <div className="space-y-3">
          {analyticsData.categories.map((category: any, idx: number) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{category.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">₹{category.spent}Cr</span>
                  <span className={`text-xs font-medium flex items-center gap-1 ${
                    category.trend > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {category.trend > 0 ? '+' : ''}{category.trend}%
                  </span>
                </div>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="h-2 bg-primary rounded-full"
                  style={{ width: `${category.percentage}%` }}
                />
              </div>
              <div className="text-xs text-muted-foreground">{category.percentage}% of total spend</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Forecast & Predictions */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          Forecasts & Predictions
        </h3>
        <div className="space-y-4">
          <div className="p-3 bg-gradient-to-r from-blue-50 to-blue-100/60 dark:from-blue-900/30 dark:to-blue-900/10 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-900 dark:text-blue-100">Q4 Prediction</span>
              <span className="text-xs text-blue-700 dark:text-blue-300">{analyticsData.forecasts.q4.confidence}% confidence</span>
            </div>
            <div className="text-lg font-bold text-blue-900 dark:text-blue-100">₹{analyticsData.forecasts.q4.predicted}Cr</div>
            <div className="text-xs text-blue-700 dark:text-blue-300 mt-1">
              Based on seasonal trends and pipeline
            </div>
          </div>

          <div className="p-3 bg-gradient-to-r from-green-50 to-green-100/60 dark:from-green-900/30 dark:to-green-900/10 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-green-900 dark:text-green-100">Year-End Forecast</span>
              <span className="text-xs text-green-700 dark:text-green-300">{analyticsData.forecasts.yearly.confidence}% confidence</span>
            </div>
            <div className="text-lg font-bold text-green-900 dark:text-green-100">₹{analyticsData.forecasts.yearly.predicted}Cr</div>
            <div className="text-xs text-green-700 dark:text-green-300 mt-1">
              ₹{Math.abs(analyticsData.forecasts.yearly.variance).toFixed(1)}Cr under budget
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Key Factors</h4>
            {analyticsData.forecasts.q4.factors.map((factor: string, idx: number) => (
              <div key={idx} className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-600" />
                <span className="text-xs text-muted-foreground">{factor}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Action Recommendations */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Zap className="h-4 w-4 text-primary" />
          Recommended Actions
        </h3>
        <div className="space-y-3">
          <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-900 dark:text-green-100">Scale Technology Investments</p>
                <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                  165% ROI suggests opportunity to increase allocation by ₹10-15Cr
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-2">
              <Target className="h-4 w-4 text-blue-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">Optimize Infrastructure</p>
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                  Review ₹8.8Cr underspend for efficiency opportunities
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-orange-900 dark:text-orange-100">Monitor High Utilizers</p>
                <p className="text-xs text-orange-700 dark:text-orange-300 mt-1">
                  Manufacturing at 94% needs close budget tracking
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}