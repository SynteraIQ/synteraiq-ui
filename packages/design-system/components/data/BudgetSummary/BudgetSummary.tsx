import React from 'react';
import { 
  Building2, 
  TrendingUp, 
  DollarSign, 
  PieChart,
  Briefcase,
  Users
} from 'lucide-react';

export interface Department {
  name: string;
  budget: number;
  spent: number;
  remaining: number;
  projects: number;
}

export interface BudgetSummaryProps {
  totalBudget: number;
  totalSpent: number;
  totalRemaining: number;
  totalProjects: number;
  totalDepartments: number;
  departments: Department[];
}

const departmentIcons: Record<string, React.ElementType> = {
  'CEO Office': Users,
  'FMS': TrendingUp,
  'IT': Building2,
  'Non-Aero': Briefcase,
  'S & V': PieChart
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};

const getUtilizationColor = (percentage: number) => {
  if (percentage === 0) return 'bg-slate-200';
  if (percentage < 30) return 'bg-emerald-500';
  if (percentage < 60) return 'bg-blue-500';
  if (percentage < 80) return 'bg-amber-500';
  return 'bg-red-500';
};

export const BudgetSummary: React.FC<BudgetSummaryProps> = ({
  totalBudget,
  totalSpent,
  totalRemaining,
  totalProjects,
  totalDepartments,
  departments
}) => {
  const utilizationPercentage = (totalSpent / totalBudget) * 100;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-xl p-6 border border-blue-100 dark:border-blue-900">
        <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
          <DollarSign className="h-6 w-6 text-blue-600" />
          Workspace Budget Overview
        </h2>
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-background rounded-lg p-4 border shadow-sm">
            <p className="text-xs text-muted-foreground mb-1">Total Budget</p>
            <p className="text-xl font-bold text-foreground">{formatCurrency(totalBudget)}</p>
          </div>
          
          <div className="bg-background rounded-lg p-4 border shadow-sm">
            <p className="text-xs text-muted-foreground mb-1">Total Spent</p>
            <p className="text-xl font-bold text-emerald-600">{formatCurrency(totalSpent)}</p>
          </div>
          
          <div className="bg-background rounded-lg p-4 border shadow-sm">
            <p className="text-xs text-muted-foreground mb-1">Total Remaining</p>
            <p className="text-xl font-bold text-blue-600">{formatCurrency(totalRemaining)}</p>
          </div>
          
          <div className="bg-background rounded-lg p-4 border shadow-sm">
            <p className="text-xs text-muted-foreground mb-1">Total Projects</p>
            <p className="text-xl font-bold text-foreground">{totalProjects}</p>
          </div>
          
          <div className="bg-background rounded-lg p-4 border shadow-sm">
            <p className="text-xs text-muted-foreground mb-1">Departments</p>
            <p className="text-xl font-bold text-foreground">{totalDepartments}</p>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="bg-background rounded-lg p-4 border">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Overall Budget Utilization</span>
            <span className="text-sm font-bold">{utilizationPercentage.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${getUtilizationColor(utilizationPercentage)}`}
              style={{ width: `${utilizationPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Department Cards */}
      <div>
        <h3 className="text-lg font-semibold mb-4 text-foreground">Department Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept, index) => {
            const Icon = departmentIcons[dept.name] || Building2;
            const deptUtilization = dept.budget > 0 ? (dept.spent / dept.budget) * 100 : 0;
            
            return (
              <div 
                key={dept.name}
                className="bg-card border rounded-xl p-5 hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-lg">
                      <Icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{dept.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        {dept.projects} {dept.projects === 1 ? 'Project' : 'Projects'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium px-2 py-1 bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 rounded-full">
                    #{index + 1}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Budget</span>
                    <span className="text-sm font-semibold">{formatCurrency(dept.budget)}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Spent</span>
                    <span className="text-sm font-semibold text-emerald-600">
                      {formatCurrency(dept.spent)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Remaining</span>
                    <span className="text-sm font-semibold text-blue-600">
                      {formatCurrency(dept.remaining)}
                    </span>
                  </div>

                  {/* Department Progress Bar */}
                  <div className="pt-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-muted-foreground">Utilization</span>
                      <span className="text-xs font-medium">{deptUtilization.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${getUtilizationColor(deptUtilization)}`}
                        style={{ width: `${deptUtilization}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Note */}
      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-lg p-4">
        <p className="text-sm text-amber-800 dark:text-amber-200">
          💡 <strong>Note:</strong> This summary provides a clear picture of the financial allocations 
          and the remaining budget for each department within our workspace. 
          All amounts are in USD and updated in real-time.
        </p>
      </div>
    </div>
  );
};