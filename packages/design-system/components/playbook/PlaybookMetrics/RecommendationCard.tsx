/**
 * RecommendationCard - AI recommendation item for playbook dashboards
 * 
 * Features:
 * - Colored icon background
 * - Title and description
 * - Arrow indicator with animation
 * - Hover effects
 */

import React from 'react';
import { ArrowUpRight, LucideIcon } from 'lucide-react';
import { playbookTokens, cnPlaybook } from '../../../tokens/playbook-tokens';

interface RecommendationCardProps {
  icon: LucideIcon;
  iconColor: string;
  iconBgColor: string;
  title: string;
  description: string;
  onClick?: () => void;
  className?: string;
}

export const RecommendationCard = React.memo(function RecommendationCard({
  icon: Icon,
  iconColor,
  iconBgColor,
  title,
  description,
  onClick,
  className = '',
}: RecommendationCardProps) {
  return (
    <div
      className={cnPlaybook(playbookTokens.cards.recommendation, className)}
      onClick={onClick}
    >
      {/* Icon */}
      <div 
        className="p-1.5 rounded"
        style={{ backgroundColor: iconBgColor }}
      >
        <Icon className={playbookTokens.icons.recommendationIcon} style={{ color: iconColor }} />
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      </div>
      
      {/* Arrow indicator */}
      <ArrowUpRight className={playbookTokens.icons.arrow} />
    </div>
  );
});

