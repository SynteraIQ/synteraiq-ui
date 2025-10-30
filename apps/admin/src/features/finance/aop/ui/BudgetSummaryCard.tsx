/**
 * BudgetSummaryCard Component
 * 
 * Displays comprehensive budget summary for AOP projects
 * Shows: Total, Approved, Pending, Available budgets with visual progress
 */

import { Card, CardHeader, CardTitle, CardContent } from '@synteraiq/design-system';
import { DollarSign, TrendingUp, Clock, CheckCircle } from 'lucide-react';

interface BudgetSummaryCardProps {
  totalBudget: number;
  approvedBudget: number;
  pendingBudget: number;
  availableBudget: number;
  totalBudgetDisplay?: string;
  approvedBudgetDisplay?: string;
  pendingBudgetDisplay?: string;
  availableBudgetDisplay?: string;
}

export const BudgetSummaryCard = ({
  totalBudget,
  approvedBudget,
  pendingBudget,
  availableBudget,
  totalBudgetDisplay,
  approvedBudgetDisplay,
  pendingBudgetDisplay,
  availableBudgetDisplay
}: BudgetSummaryCardProps) => {
  
  // Calculate percentages
  const approvedPercent = totalBudget > 0 ? (approvedBudget / totalBudget) * 100 : 0;
  const pendingPercent = totalBudget > 0 ? (pendingBudget / totalBudget) * 100 : 0;
  const availablePercent = totalBudget > 0 ? (availableBudget / totalBudget) * 100 : 0;

  const budgetItems = [
    {
      label: 'Total Budget',
      value: totalBudget,
      display: totalBudgetDisplay || `₹${(totalBudget / 10000000).toFixed(2)} Cr`,
      icon: DollarSign,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      label: 'Approved',
      value: approvedBudget,
      display: approvedBudgetDisplay || `₹${(approvedBudget / 100000).toFixed(2)} L`,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      percent: approvedPercent
    },
    {
      label: 'Pending',
      value: pendingBudget,
      display: pendingBudgetDisplay || `₹${(pendingBudget / 100000).toFixed(2)} L`,
      icon: Clock,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      percent: pendingPercent
    },
    {
      label: 'Available',
      value: availableBudget,
      display: availableBudgetDisplay || `₹${(availableBudget / 100000).toFixed(2)} L`,
      icon: TrendingUp,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      percent: availablePercent
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-medium">Budget Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Budget Items */}
        <div className="grid grid-cols-2 gap-3">
          {budgetItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${item.bgColor}`}>
                  <Icon className={`h-4 w-4 ${item.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className={`text-sm font-semibold ${item.color}`}>
                    {item.display}
                  </p>
                  {item.percent !== undefined && (
                    <p className="text-xs text-muted-foreground">
                      {item.percent.toFixed(1)}%
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Visual Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Budget Utilization</span>
            <span>{(approvedPercent + pendingPercent).toFixed(1)}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full flex">
              {/* Approved */}
              <div 
                className="bg-green-500"
                style={{ width: `${approvedPercent}%` }}
                title={`Approved: ${approvedPercent.toFixed(1)}%`}
              />
              {/* Pending */}
              <div 
                className="bg-amber-500"
                style={{ width: `${pendingPercent}%` }}
                title={`Pending: ${pendingPercent.toFixed(1)}%`}
              />
            </div>
          </div>
          <div className="flex justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-sm" />
              <span className="text-muted-foreground">Approved</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-amber-500 rounded-sm" />
              <span className="text-muted-foreground">Pending</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gray-200 rounded-sm" />
              <span className="text-muted-foreground">Available</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

