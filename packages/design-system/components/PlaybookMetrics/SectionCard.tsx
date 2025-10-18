/**
 * SectionCard - Container card for sections on playbook pages
 * 
 * Features:
 * - Colored left border (playbook branding)
 * - Icon with background
 * - Title and optional subtitle
 * - Shadow effects
 */

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card } from '../ui/Card/Card';
import { playbookTokens, getPlaybookBg, cnPlaybook } from '../../tokens/playbook-tokens';

interface SectionCardProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  iconColor?: string;
  borderColor?: string;
  variant?: 'primary' | 'secondary' | 'gradient';
  gradientColors?: string; // Custom gradient classes
  children: React.ReactNode;
  className?: string;
}

export function SectionCard({
  title,
  subtitle,
  icon: Icon,
  iconColor,
  borderColor,
  variant = 'primary',
  gradientColors,
  children,
  className = '',
}: SectionCardProps) {
  const cardClass = variant === 'secondary' 
    ? playbookTokens.cards.secondary 
    : playbookTokens.cards.primary;

  const containerClass = cnPlaybook(
    cardClass,
    variant === 'gradient' && gradientColors ? gradientColors : '',
    className
  );

  return (
    <Card 
      className={containerClass}
      style={borderColor ? { borderLeftColor: borderColor } : undefined}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        {Icon && iconColor && (
          <div 
            className={playbookTokens.icons.sectionIcon}
            style={getPlaybookBg(iconColor, 10)}
          >
            <Icon 
              className={playbookTokens.icons.headerIcon} 
              style={{ color: iconColor }} 
            />
          </div>
        )}
        <div className="flex-1">
          <h3 className={playbookTokens.typography.sectionTitle}>{title}</h3>
          {subtitle && (
            <p className={playbookTokens.typography.sectionSubtitle}>{subtitle}</p>
          )}
        </div>
      </div>
      
      {/* Content */}
      {children}
    </Card>
  );
}

