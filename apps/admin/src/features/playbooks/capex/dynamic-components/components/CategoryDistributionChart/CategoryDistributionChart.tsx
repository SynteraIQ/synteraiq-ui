import { memo } from 'react';
import { cn } from '@synteraiq/design-system';
import { formatCurrency } from '@/src/features/platform/common/utils/format';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@synteraiq/design-system';
import { PieChart } from 'lucide-react';

import type { CategoryDistributionChartProps, CategoryData } from './CategoryDistributionChart.types';

// Color palette for categories
const CATEGORY_COLORS = [
  '#3b82f6', // blue-500
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
  '#06b6d4', // cyan-500
  '#84cc16', // lime-500
  '#f97316', // orange-500
  '#6366f1', // indigo-500
];

// Helper to calculate segments
function calculateSegments(categories: CategoryData[]) {
  if (!categories.length) return [];

  let cumulativePercentage = 0;
  return categories.map((cat, index) => {
    const startAngle = cumulativePercentage * 3.6;
    cumulativePercentage += cat.percentage ?? 0;
    const endAngle = cumulativePercentage * 3.6;
    const color = CATEGORY_COLORS[index % CATEGORY_COLORS.length];

    return {
      ...cat,
      color,
      startAngle,
      endAngle,
    };
  });
}

export const CategoryDistributionChart = memo(function CategoryDistributionChart({
  data,
  total_budget,
  total_budget_display,
  className,
}: CategoryDistributionChartProps) {
  const categories = data ?? [];
  const totalDisplay = total_budget_display || formatCurrency(total_budget ?? 0);
  const segments = calculateSegments(categories);

  if (!categories.length) {
    return (
      <Card className={className}>
        <CardContent className="flex h-40 items-center justify-center text-muted-foreground">
          No category data available
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn('', className)}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <PieChart className="h-5 w-5 text-muted-foreground" />
          Budget Distribution by Category
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Donut Chart */}
          <div className="relative mx-auto h-48 w-48 flex-shrink-0 lg:mx-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              {segments.map((segment, index) => {
                const radius = 40;
                const circumference = 2 * Math.PI * radius;
                const arcLength = ((segment.percentage ?? 0) / 100) * circumference;
                const dashOffset = segments
                  .slice(0, index)
                  .reduce((acc, s) => acc + ((s.percentage ?? 0) / 100) * circumference, 0);

                return (
                  <circle
                    key={segment.category}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={segment.color}
                    strokeWidth="16"
                    strokeDasharray={`${arcLength} ${circumference}`}
                    strokeDashoffset={-dashOffset}
                    className="transition-all duration-300 hover:opacity-80"
                  />
                );
              })}
            </svg>
            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs text-muted-foreground">Total</span>
              <span className="text-sm font-semibold">{totalDisplay}</span>
            </div>
          </div>

          {/* Legend / Category Details */}
          <div className="flex-1 space-y-2">
            {segments.map((segment) => (
              <CategoryRow key={segment.category} category={segment} color={segment.color} />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

interface CategoryRowProps {
  category: CategoryData;
  color: string;
}

function CategoryRow({ category, color }: CategoryRowProps) {
  const percentage = category.percentage ?? 0;

  return (
    <div className="flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-muted/50">
      {/* Color indicator */}
      <div
        className="h-3 w-3 flex-shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />

      {/* Category name and percentage */}
      <div className="flex flex-1 items-center justify-between gap-2">
        <div className="flex flex-col">
          <span className="text-sm font-medium">{category.category}</span>
          <span className="text-xs text-muted-foreground">
            {category.total_budget_display || formatCurrency(category.total_budget ?? 0)}
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-sm font-semibold">{percentage.toFixed(1)}%</span>
          <span className="text-xs text-muted-foreground">
            Allocated: {category.allocated_display || formatCurrency(category.allocated ?? 0)}
          </span>
        </div>
      </div>

      {/* Visual bar */}
      <div className="hidden w-20 sm:block">
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${percentage}%`,
              backgroundColor: color,
            }}
          />
        </div>
      </div>
    </div>
  );
}
