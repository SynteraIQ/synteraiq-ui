/**
 * MetricCard - Reusable metric display card for playbook dashboards
 * 
 * Features:
 * - Optional progress bar with glow effect
 * - Status badges
 * - Trend indicators
 * - Activity pulse dots
 * - Hover effects
 */

import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { playbookTokens, getProgressBarStyle, cnPlaybook } from '../../../tokens/playbook-tokens';

/** Semantic `color` values must map to real CSS — `style={{ color: "info" }}` is invalid and hides Lucide icons. */
function metricIconClassName(color?: string): string {
  const c = color ?? 'default';
  const map: Record<string, string> = {
    info: 'text-blue-600 dark:text-blue-400',
    success: 'text-emerald-600 dark:text-emerald-400',
    warning: 'text-amber-600 dark:text-amber-400',
    default: 'text-muted-foreground',
    danger: 'text-red-600 dark:text-red-400',
  };
  return map[c] ?? 'text-primary';
}

function isCssColorLiteral(color?: string): boolean {
  if (!color) return false;
  return (
    color.startsWith('#') ||
    color.startsWith('rgb') ||
    color.startsWith('hsl') ||
    color.startsWith('var(')
  );
}

interface MetricCardProps {
  label?: string;
  title?: string; // Legacy alias for label
  value: string | number;
  subtext?: string;
  subtitle?: string; // Legacy alias for subtext
  
  // Legacy props from old MetricCard
  icon?: any; // LucideIcon
  color?: string;
  
  // Visual enhancements
  progress?: {
    value: number; // 0-100
    color: string;
  };
  
  trend?: {
    value: string | number; // e.g., "+12% YoY" or 12
    direction?: 'up' | 'down' | 'neutral';
    isPositive?: boolean; // Legacy prop
  };
  
  badge?: {
    text: string;
    color: string;
  };
  
  pulse?: {
    color: 'green' | 'amber' | 'blue' | 'red';
  };
  
  // Interactions
  onClick?: () => void;
  className?: string;
}

export const MetricCard = React.memo(function MetricCard({
  label,
  title,
  value,
  subtext,
  subtitle,
  icon: Icon,
  color,
  progress,
  trend,
  badge,
  pulse,
  onClick,
  className = '',
}: MetricCardProps) {
  // Support both label/title and subtext/subtitle for backward compatibility
  const displayLabel = label || title || '';
  const displaySubtext = subtext || subtitle;
  
  // Support legacy trend format
  const trendDirection = trend?.direction || (trend?.isPositive ? 'up' : trend?.isPositive === false ? 'down' : 'neutral');
  const TrendIcon = trendDirection === 'up' ? TrendingUp : trendDirection === 'down' ? TrendingDown : null;
  
  const pulseClass = pulse ? {
    green: playbookTokens.badges.pulseGreen,
    amber: playbookTokens.badges.pulseAmber,
    blue: playbookTokens.badges.pulseBlue,
    red: playbookTokens.badges.pulseRed,
  }[pulse.color] : '';

  const trendColorClass = trendDirection ? {
    up: playbookTokens.typography.trendPositive,
    down: playbookTokens.typography.trendNegative,
    neutral: playbookTokens.typography.trendNeutral,
  }[trendDirection] : '';

  return (
    <div
      className={cnPlaybook(
        playbookTokens.cards.metric,
        progress && 'group',
        className
      )}
      onClick={onClick}
    >
      {/* Optional Icon — semantic color names need Tailwind classes; hex/rgb use style */}
      {Icon && (
        <div className="mb-2">
          <Icon
            className={cnPlaybook(
              'h-5 w-5 shrink-0',
              isCssColorLiteral(color) ? '' : metricIconClassName(color)
            )}
            style={isCssColorLiteral(color) ? { color } : undefined}
            aria-hidden
          />
        </div>
      )}
      
      {/* Label */}
      <p className={playbookTokens.typography.metricLabel}>{displayLabel}</p>
      
      {/* Value (string amounts should include ₹ from formatters) */}
      <p className={cnPlaybook(playbookTokens.typography.metricValue, 'font-sans tabular-nums')}>{value}</p>
      
      {/* Subtext or secondary info */}
      <div className="flex items-center gap-1 mt-1">
        {/* Subtext */}
        {displaySubtext && !trend && !badge && !pulse && (
          <p className={playbookTokens.typography.metricSubtext}>{displaySubtext}</p>
        )}
        
        {/* Trend indicator */}
        {trend && (
          <div className={cnPlaybook('flex items-center', trendColorClass)}>
            {TrendIcon && <TrendIcon className="h-3 w-3 mr-1" />}
            {trend.value}
          </div>
        )}
        
        {/* Status badge */}
        {badge && (
          <span 
            className={playbookTokens.badges.status}
            style={{ 
              backgroundColor: `${badge.color}15`, 
              color: badge.color 
            }}
          >
            {badge.text}
          </span>
        )}
        
        {/* Pulse indicator */}
        {pulse && displaySubtext && (
          <>
            <span className={playbookTokens.typography.metricSubtext}>{displaySubtext}</span>
            <span className={pulseClass} />
          </>
        )}
      </div>
      
      {/* Progress bar */}
      {progress && (
        <div className="mt-2">
          <div className={playbookTokens.progressBar.track}>
            <div 
              className={cnPlaybook(playbookTokens.progressBar.fill, 'group-hover:opacity-90')}
              style={getProgressBarStyle(progress.color, progress.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
});

