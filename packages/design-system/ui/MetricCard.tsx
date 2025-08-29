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
  size?: 'default' | 'compact';
  className?: string;
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  subtitle,
  color = 'default',
  size = 'default',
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

  const isCompact = size === 'compact';
  
  return (
    <Card className={cn(
      "transition-all hover:shadow-md border",
      isCompact ? "p-2.5" : "p-4",
      colorStyles[color],
      className
    )}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className={cn(
            "font-medium text-muted-foreground uppercase tracking-wider",
            isCompact ? "text-[10px] mb-0.5" : "text-xs mb-1",
            iconColors[color]
          )}>
            {title}
          </p>
          <p className={cn(
            "font-bold text-foreground break-words",
            isCompact ? "text-lg" : "text-2xl"
          )}>
            {value}
          </p>
          {subtitle && (
            <p className={cn(
              "text-muted-foreground",
              isCompact ? "text-[10px] mt-0.5" : "text-xs mt-1",
              iconColors[color]
            )}>
              {subtitle}
            </p>
          )}
          {trend && (
            <div className={cn(
              "flex items-center gap-1",
              isCompact ? "mt-1" : "mt-2"
            )}>
              {trend.isPositive ? (
                <TrendingUp className={cn(isCompact ? "h-2.5 w-2.5" : "h-3 w-3", "text-emerald-600")} />
              ) : (
                <TrendingDown className={cn(isCompact ? "h-2.5 w-2.5" : "h-3 w-3", "text-red-600")} />
              )}
              <span className={cn(
                "font-medium",
                isCompact ? "text-[10px]" : "text-xs",
                trend.isPositive ? "text-emerald-600" : "text-red-600"
              )}>
                {trend.value}%
              </span>
            </div>
          )}
        </div>
        <div className={cn(
          "rounded-lg flex-shrink-0",
          isCompact ? "p-1.5" : "p-2",
          iconColors[color]
        )}>
          <Icon className={cn(
            "bg-transparent",
            isCompact ? "h-4 w-4" : "h-5 w-5"
          )} />
        </div>
      </div>
    </Card>
  );
}