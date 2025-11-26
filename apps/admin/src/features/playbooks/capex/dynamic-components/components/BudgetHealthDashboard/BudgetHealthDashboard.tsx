import { memo } from 'react';
import { cn } from '@synteraiq/design-system';
import { formatCurrency } from '@/src/features/platform/common/utils/format';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
  Badge,
  Alert,
  AlertDescription,
  AlertTitle,
} from '@synteraiq/design-system';
import { AlertCircle, AlertTriangle, Info, CheckCircle, TrendingUp, TrendingDown } from 'lucide-react';

import type { BudgetHealthDashboardProps, BudgetAlert } from './BudgetHealthDashboard.types';

const gradeColors: Record<string, string> = {
  Excellent: 'bg-green-500',
  Good: 'bg-blue-500',
  Fair: 'bg-yellow-500',
  Poor: 'bg-red-500',
};

const gradeTextColors: Record<string, string> = {
  Excellent: 'text-green-600',
  Good: 'text-blue-600',
  Fair: 'text-yellow-600',
  Poor: 'text-red-600',
};

const alertIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  critical: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const alertVariants: Record<string, 'destructive' | 'default'> = {
  critical: 'destructive',
  warning: 'default',
  info: 'default',
};

export const BudgetHealthDashboard = memo(function BudgetHealthDashboard({
  status,
  health_score,
  health_grade,
  alerts,
  recommendations,
  fiscal_year,
  title,
  className,
}: BudgetHealthDashboardProps) {
  const displayValues = {
    totalBudget: status?.total_budget_display || formatCurrency(status?.total_budget ?? 0),
    allocated: status?.allocated_display || formatCurrency(status?.allocated ?? 0),
    reserved: status?.reserved_display || formatCurrency(status?.reserved ?? 0),
    available: status?.available_display || formatCurrency(status?.available ?? 0),
  };

  const scoreColor = health_score >= 80
    ? 'text-green-600'
    : health_score >= 60
    ? 'text-blue-600'
    : health_score >= 40
    ? 'text-yellow-600'
    : 'text-red-600';

  return (
    <div className={cn('space-y-4', className)}>
      {/* Health Score Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between text-lg">
            <div className="flex items-center gap-2">
              <span>{title || 'Budget Health'}</span>
              {fiscal_year && !title && (
                <Badge variant="secondary" className="text-xs font-normal">
                  FY{fiscal_year}
                </Badge>
              )}
            </div>
            <Badge variant="outline" className={cn('text-sm font-semibold', gradeTextColors[health_grade] || 'text-gray-600')}>
              {health_grade}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            {/* Score Circle */}
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-muted/20"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${health_score * 2.51} 251`}
                  className={scoreColor}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={cn('text-2xl font-bold', scoreColor)}>{Math.round(health_score)}</span>
                <span className="text-xs text-muted-foreground">/ 100</span>
              </div>
            </div>

            {/* Budget Summary */}
            <div className="flex-1 space-y-3">
              <div className="text-sm text-muted-foreground">
                Total Budget: <span className="font-semibold text-foreground">{displayValues.totalBudget}</span>
              </div>

              {/* Allocation Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Allocated</span>
                  <span className="font-medium">{displayValues.allocated} <span className="text-muted-foreground">({(status?.allocated_percentage ?? 0).toFixed(1)}%)</span></span>
                </div>
                <Progress value={status?.allocated_percentage ?? 0} className="h-2 [&>div]:bg-blue-500" />
              </div>

              {/* Reserved Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Reserved</span>
                  <span className="font-medium">{displayValues.reserved} <span className="text-muted-foreground">({(status?.reserved_percentage ?? 0).toFixed(1)}%)</span></span>
                </div>
                <Progress value={status?.reserved_percentage ?? 0} className="h-2 [&>div]:bg-amber-500" />
              </div>

              {/* Available Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Available</span>
                  <span className="font-medium">{displayValues.available} <span className="text-muted-foreground">({(status?.available_percentage ?? 0).toFixed(1)}%)</span></span>
                </div>
                <Progress value={status?.available_percentage ?? 0} className="h-2 [&>div]:bg-emerald-500" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts */}
      {alerts && alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert, index) => {
            const Icon = alertIcons[alert.type] || Info;
            return (
              <Alert key={index} variant={alertVariants[alert.type]}>
                <Icon className="h-4 w-4" />
                <AlertTitle>{alert.message}</AlertTitle>
                <AlertDescription>{alert.detail}</AlertDescription>
              </Alert>
            );
          })}
        </div>
      )}

      {/* Recommendations */}
      {recommendations && recommendations.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-green-600" />
              Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm text-muted-foreground">
              {recommendations.map((rec, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  {rec}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
});
