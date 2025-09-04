'use client';

import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from '..';
import { cn } from '..';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  subtitle?: string;
  color?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  subtitle,
  color = 'default',
  className
}: MetricCardProps) {

  const colorStyles = {
    default: 'bg-background border-border',
    success: 'bg-emerald-500 border-emerald-200 ',
    warning: 'bg-amber-500 border-amber-200',
    danger: 'bg-red-500 border-red-200',
    info: 'bg-blue-500 border-blue-200',
  };

  const iconColors = {
    default: 'text-muted-foreground',
    success: 'text-white',
    warning: 'text-white',
    danger: 'text-white',
    info: 'text-white',
  };

  return (
    <Card className={cn(
      "p-2.5 xl:p-3 transition-all hover:shadow-md border",
      colorStyles[color],
      className
    )}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className={cn("text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-0.5", iconColors[color])}>
            {title}
          </p>
          <p className="text-base xl:text-lg font-bold text-foreground whitespace-nowrap">
            {value}
          </p>
          {subtitle && (
            <p className={cn("text-[10px] text-muted-foreground mt-0.5", iconColors[color])}>
              {subtitle}
            </p>
          )}
          {trend && (
            <div className="flex items-center gap-1 mt-1 xl:mt-1.5">
              {trend.isPositive ? (
                <TrendingUp className="h-3 w-3 text-emerald-600" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-600" />
              )}
              <span className={cn(
                "text-[10px] font-medium",
                trend.isPositive ? "text-emerald-600" : "text-red-600"
              )}>
                {trend.value}%
              </span>
            </div>
          )}
        </div>
        <div className={cn(
          "p-1 xl:p-1.5 rounded-lg flex-shrink-0",
          iconColors[color]
        )}>
          <Icon className="h-3.5 w-3.5 xl:h-4 xl:w-4 bg-transparent" />
        </div>
      </div>
    </Card>
  );
}