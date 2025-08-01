import * as React from 'react';
import { cn } from '@synteraiq/utils';
import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown } from 'lucide-react';

export interface StatsCardProps {
  /**
   * The title/label for the stat
   */
  title: string;
  /**
   * The main value to display
   */
  value: string | number;
  /**
   * Optional subtitle or description
   */
  subtitle?: string;
  /**
   * Icon to display
   */
  icon?: React.ReactNode;
  /**
   * Background color for the icon container
   */
  iconColor?: string;
  /**
   * Change percentage (optional)
   */
  change?: number;
  /**
   * Type of change (increase/decrease) - auto-determined from change value if not provided
   */
  changeType?: 'increase' | 'decrease' | 'neutral';
  /**
   * Custom change label (defaults to "vs last month")
   */
  changeLabel?: string;
  /**
   * Color scheme for the card
   */
  variant?: 'default' | 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'yellow';
  /**
   * Size variant
   */
  size?: 'sm' | 'md' | 'lg';
  /**
   * Custom className
   */
  className?: string;
  /**
   * Whether to show hover effects
   */
  hoverable?: boolean;
}

const variantConfig = {
  default: {
    iconBg: 'bg-gray-100',
    iconColor: 'text-gray-600',
    valueColor: 'text-gray-900',
  },
  blue: {
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    valueColor: 'text-gray-900',
  },
  green: {
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    valueColor: 'text-gray-900',
  },
  purple: {
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    valueColor: 'text-gray-900',
  },
  orange: {
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    valueColor: 'text-gray-900',
  },
  red: {
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    valueColor: 'text-gray-900',
  },
  yellow: {
    iconBg: 'bg-yellow-100',
    iconColor: 'text-yellow-600',
    valueColor: 'text-gray-900',
  },
};

const sizeConfig = {
  sm: {
    padding: 'p-4',
    titleSize: 'text-sm',
    valueSize: 'text-xl',
    subtitleSize: 'text-xs',
    iconSize: 'h-5 w-5',
    iconPadding: 'p-2',
    changeSize: 'text-xs',
  },
  md: {
    padding: 'p-6',
    titleSize: 'text-sm',
    valueSize: 'text-2xl',
    subtitleSize: 'text-xs',
    iconSize: 'h-6 w-6',
    iconPadding: 'p-3',
    changeSize: 'text-sm',
  },
  lg: {
    padding: 'p-8',
    titleSize: 'text-base',
    valueSize: 'text-3xl',
    subtitleSize: 'text-sm',
    iconSize: 'h-8 w-8',
    iconPadding: 'p-4',
    changeSize: 'text-base',
  },
};

/**
 * StatsCard component for displaying key metrics with optional trends and icons
 * 
 * @example
 * ```tsx
 * <StatsCard 
 *   title="Total Revenue"
 *   value="$2.4M"
 *   change={12.5}
 *   icon={<DollarSign />}
 *   variant="green"
 * />
 * ```
 */
export const StatsCard = React.forwardRef<HTMLDivElement, StatsCardProps>(
  ({
    title,
    value,
    subtitle,
    icon,
    iconColor,
    change,
    changeType,
    changeLabel = 'vs last month',
    variant = 'default',
    size = 'md',
    className,
    hoverable = true,
    ...props
  }, ref) => {
    const config = variantConfig[variant];
    const sizeConf = sizeConfig[size];
    
    // Auto-determine change type if not provided
    const actualChangeType = changeType || (change !== undefined ? (change >= 0 ? 'increase' : 'decrease') : undefined);
    
    const getChangeIcon = () => {
      if (actualChangeType === 'increase') {
        return <ArrowUpRight className="h-4 w-4 text-green-600" />;
      } else if (actualChangeType === 'decrease') {
        return <ArrowDownRight className="h-4 w-4 text-red-600" />;
      }
      return null;
    };

    const getChangeColor = () => {
      if (actualChangeType === 'increase') {
        return 'text-green-600';
      } else if (actualChangeType === 'decrease') {
        return 'text-red-600';
      }
      return 'text-gray-600';
    };

    return (
      <div
        ref={ref}
        className={cn(
          'bg-white border border-gray-200 rounded-lg shadow-sm',
          hoverable && 'hover:shadow-md transition-shadow duration-200',
          sizeConf.padding,
          className
        )}
        {...props}
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className={cn(
              'font-medium text-gray-600 mb-1',
              sizeConf.titleSize
            )}>
              {title}
            </p>
            
            <p className={cn(
              'font-bold mb-2',
              sizeConf.valueSize,
              config.valueColor
            )}>
              {value}
            </p>

            {subtitle && (
              <p className={cn(
                'text-gray-500 mb-2',
                sizeConf.subtitleSize
              )}>
                {subtitle}
              </p>
            )}

            {change !== undefined && (
              <div className="flex items-center">
                {getChangeIcon()}
                <span className={cn(
                  'font-medium ml-1',
                  sizeConf.changeSize,
                  getChangeColor()
                )}>
                  {Math.abs(change)}%
                </span>
                <span className={cn(
                  'text-gray-500 ml-1',
                  sizeConf.changeSize
                )}>
                  {changeLabel}
                </span>
              </div>
            )}
          </div>

          {icon && (
            <div className={cn(
              'rounded-full flex items-center justify-center flex-shrink-0',
              iconColor || config.iconBg,
              sizeConf.iconPadding
            )}>
              <div className={cn(
                sizeConf.iconSize,
                iconColor ? '' : config.iconColor
              )}>
                {icon}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

StatsCard.displayName = 'StatsCard';