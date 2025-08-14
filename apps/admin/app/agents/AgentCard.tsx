import * as React from 'react';
import { LucideIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader } from "@synteraiq/design-system/shadcn/card";
import { cn } from '@synteraiq/design-system';

export interface AgentCardProps {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
  borderColor: string;
  stats: {
    label: string;
    value: string;
  }[];
  onClick?: () => void;
  className?: string;
  showToast?: boolean;
}

export const AgentCard = React.forwardRef<HTMLDivElement, AgentCardProps>(
  ({ 
    id, 
    name, 
    description, 
    icon: Icon, 
    gradient, 
    borderColor, 
    stats, 
    onClick,
    className,
    showToast = true
  }, ref) => {
    const handleClick = () => {
      if (showToast) {
        toast.info(`Opening ${name}...`, {
          icon: <Icon className="h-4 w-4" />,
          duration: 2000
        });
      }
      if (onClick) {
        setTimeout(onClick, 300); // Small delay for toast to show
      }
    };

    return (
      <Card
        ref={ref}
        onClick={handleClick}
        className={cn(
          "cursor-pointer border-t-4 py-0",
          "transition-all duration-300 ease-out",
          "hover:shadow-xl hover:scale-[1.02] hover:-translate-y-1",
          "animate-in fade-in-0 slide-in-from-bottom-4 duration-500",
          borderColor,
          className
        )}
      >
        <CardHeader className="pb-4 px-4 sm:px-5 lg:px-6 pt-4 sm:pt-5 lg:pt-6">
          <div className="flex items-start gap-4">
            <div className={cn(
              "w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center flex-shrink-0",
              gradient
            )}>
              <Icon className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground mb-1">
                {name}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {description}
              </p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="px-4 sm:px-5 lg:px-6 pb-4 sm:pb-5 lg:pb-6">
          <div className="border-t pt-4">
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <p className="text-xl font-bold text-foreground">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
);

AgentCard.displayName = 'AgentCard';