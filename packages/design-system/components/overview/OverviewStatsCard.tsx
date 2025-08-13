import * as React from 'react';
import { cn } from "../../utils";
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from "../../shadcn/card";
import { Badge } from "../../shadcn/badge";

export interface OverviewStatsCardProps {
  title: string;
  value: string;
  change: {
    value: string;
    trend: 'up' | 'down';
    positive: boolean;
  };
  icon: LucideIcon;
  iconGradient: string;
  className?: string;
}

export const OverviewStatsCard = React.forwardRef<HTMLDivElement, OverviewStatsCardProps>(
  ({ title, value, change, icon: Icon, iconGradient, className }, ref) => {
    return (
      <Card
        ref={ref}
        className={cn(
          "p-4 sm:p-5 lg:p-6 cursor-pointer border-0",
          "transition-all duration-300 ease-out",
          "hover:shadow-lg hover:scale-[1.02] hover:-translate-y-1",
          "animate-in fade-in-0 slide-in-from-bottom-4 duration-500",
          className
        )}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
              {title}
            </p>
            <p className="text-2xl sm:text-2xl lg:text-3xl font-bold text-foreground mb-3">
              {value}
            </p>
            <Badge 
              variant={change.positive ? "default" : "destructive"}
              className={cn(
                "px-2 py-0.5",
                change.positive 
                  ? "bg-green-100 text-green-700 hover:bg-green-100" 
                  : "bg-red-100 text-red-700 hover:bg-red-100"
              )}
            >
              {change.trend === 'up' ? (
                <TrendingUp className="h-3 w-3 mr-1" />
              ) : (
                <TrendingDown className="h-3 w-3 mr-1" />
              )}
              <span className="text-xs font-medium">
                {change.value}
              </span>
            </Badge>
          </div>
          <div className={cn(
            "w-12 h-12 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center",
            iconGradient
          )}>
            <Icon className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
          </div>
        </div>
      </Card>
    );
  }
);

OverviewStatsCard.displayName = 'OverviewStatsCard';