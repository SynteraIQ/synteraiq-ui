/**
 * WorkflowCard - Clickable workflow/action card for playbook dashboards
 * 
 * Features:
 * - Icon with playbook color
 * - Large metric value
 * - Arrow indicator with hover animation
 * - Scale effect on hover
 * - Subtle gradient overlay
 */

import React from 'react';
import { ArrowUpRight, LucideIcon } from 'lucide-react';
import { Card } from '../ui/Card/Card';
import { playbookTokens, cnPlaybook } from '../../tokens/playbook-tokens';

interface WorkflowCardProps {
  icon: LucideIcon;
  iconColor: string;
  title: string;
  value: string | number;
  subtitle: string;
  onClick?: () => void;
  className?: string;
}

export function WorkflowCard({
  icon: Icon,
  iconColor,
  title,
  value,
  subtitle,
  onClick,
  className = '',
}: WorkflowCardProps) {
  return (
    <Card 
      className={cnPlaybook(playbookTokens.cards.workflow, className)}
      onClick={onClick}
    >
      {/* Subtle gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg pointer-events-none" />
      
      {/* Content */}
      <div className="relative z-10">
        {/* Icon and Arrow */}
        <div className="flex items-center justify-between mb-2">
          <Icon className={playbookTokens.icons.workflowIcon} style={{ color: iconColor }} />
          <ArrowUpRight className={playbookTokens.icons.arrow} />
        </div>
        
        {/* Title */}
        <h4 className={playbookTokens.typography.cardTitle}>{title}</h4>
        
        {/* Value */}
        <p className={cnPlaybook(playbookTokens.typography.metricValue, 'mb-1')}>{value}</p>
        
        {/* Subtitle */}
        <p className={playbookTokens.typography.metricSubtext}>{subtitle}</p>
      </div>
    </Card>
  );
}

