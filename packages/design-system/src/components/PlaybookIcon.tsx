/**
 * Centralized playbook icon mapping
 * 
 * Maps backend icon names to Lucide icon components.
 * Single source of truth for playbook icons across the app.
 */

import { 
  TrendingUp, 
  MapPin, 
  BookOpen, 
  Grid, 
  Zap,
  LucideIcon 
} from 'lucide-react';

export interface PlaybookIconProps {
  name?: string;
  className?: string;
}

// Icon name mapping (backend → Lucide component)
const PLAYBOOK_ICON_MAP: Record<string, LucideIcon> = {
  // Standard products
  'trending-up': TrendingUp,
  'map-pin': MapPin,
  'book': BookOpen,        // Backend uses 'book', we render as BookOpen
  'book-open': BookOpen,   // Support both for flexibility
  
  // Custom/future playbooks
  'grid': Grid,
  'zap': Zap,
};

/**
 * Renders a playbook icon based on the icon name from backend.
 * 
 * Usage:
 *   <PlaybookIcon name="trending-up" className="h-4 w-4" />
 *   <PlaybookIcon name="book" className="h-5 w-5 text-primary" />
 */
export function PlaybookIcon({ name, className = "h-4 w-4" }: PlaybookIconProps) {
  const IconComponent = name ? PLAYBOOK_ICON_MAP[name] : undefined;
  const FallbackIcon = Grid;
  
  const Icon = IconComponent || FallbackIcon;
  
  return <Icon className={className} />;
}

/**
 * Get the icon component for use in more complex scenarios.
 * Returns the component class, not a rendered element.
 * 
 * Usage:
 *   const Icon = getPlaybookIconComponent('trending-up');
 *   return <Icon className="h-4 w-4" />;
 */
export function getPlaybookIconComponent(name?: string): LucideIcon {
  return name ? PLAYBOOK_ICON_MAP[name] || Grid : Grid;
}

/**
 * Get a rendered icon element (React node).
 * 
 * Usage:
 *   const icon = getPlaybookIconElement('map-pin', 'h-3.5 w-3.5');
 */
export function getPlaybookIconElement(name?: string, className: string = "h-4 w-4"): React.ReactNode {
  return <PlaybookIcon name={name} className={className} />;
}


