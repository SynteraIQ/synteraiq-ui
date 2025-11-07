/**
 * Centralized icon mapping for playbooks and platform entities
 * 
 * Maps backend icon names to Lucide icon components.
 * Single source of truth for all icons across the app.
 */

import {
  TrendingUp,
  MapPin,
  BookOpen,
  Grid,
  Zap,
  Building2,
  Network,
  Users,
  Shield,
  Home,
  Briefcase,
  LayoutDashboard,
  Sparkles,
  GitBranch,
  Plug,
  PlayCircle,
  Bot,
  Database,
  FileText,
  UserCheck,
  UserCog,
  ScrollText,
  LucideIcon
} from 'lucide-react';

export interface PlaybookIconProps {
  name?: string;
  className?: string;
}

// Icon name mapping (backend → Lucide component)
const ICON_MAP: Record<string, LucideIcon> = {
  // Playbooks - Standard products
  'trending-up': TrendingUp,
  'map-pin': MapPin,
  'book': BookOpen,        // Backend uses 'book', we render as BookOpen
  'book-open': BookOpen,   // Support both for flexibility

  // Playbooks - Custom
  'grid': Grid,
  'zap': Zap,
  'sparkles': Sparkles,    // AI-powered automation/playbooks

  // Platform entities
  'building-2': Building2,  // Workspaces/Business Units
  'building2': Building2,   // Alias
  'network': Network,       // Departments
  'users': Users,           // Users/People
  'shield': Shield,         // Platform Roles & Permissions
  'home': Home,            // Home (legacy)
  'layout-dashboard': LayoutDashboard,  // Dashboard/AI Insights
  'briefcase': Briefcase,  // Business Units (account level)
  'git-branch': GitBranch, // Workflows
  'plug': Plug,            // Integrations
  'play-circle': PlayCircle, // Workflow Runs
  'bot': Bot,              // AI Assistants/Agents
  'database': Database,    // AI Models
  'file-text': FileText,   // AI Prompts
  'user-check': UserCheck, // Business Roles
  'user-cog': UserCog,     // Role Mappings/Assignments
  'scroll-text': ScrollText, // Audit logs
};

/**
 * Renders an icon based on the icon name from backend.
 * Works for playbooks and platform entities.
 * 
 * Usage:
 *   <PlaybookIcon name="trending-up" className="h-4 w-4" />
 *   <PlaybookIcon name="book" className="h-5 w-5 text-primary" />
 *   <PlaybookIcon name="building-2" className="h-4 w-4" />
 */
export function PlaybookIcon({ name, className = "h-4 w-4" }: PlaybookIconProps) {
  const IconComponent = name ? ICON_MAP[name] : undefined;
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
  return name ? ICON_MAP[name] || Grid : Grid;
}

/**
 * Get a rendered icon element (React node).
 * 
 * Usage:
 *   const icon = getPlaybookIconElement('map-pin', 'h-3.5 w-3.5');
 *   const buIcon = getPlaybookIconElement('building-2', 'h-4 w-4');
 */
export function getPlaybookIconElement(name?: string, className: string = "h-4 w-4"): React.ReactNode {
  return <PlaybookIcon name={name} className={className} />;
}

/**
 * Account module icon mapping
 * Maps module IDs to icon names for consistent usage
 */
const ACCOUNT_MODULE_ICONS: Record<string, string> = {
  'overview': 'sparkles',           // Insights (violet)
  'manage-assistants': 'bot',       // Manage Assistants (cyan)
  'business-units': 'briefcase',
  'workspaces': 'briefcase',
  'departments': 'network',
  'people': 'users',                // People (indigo)
  'playbooks': 'sparkles',          // Legacy - AI assistants
  'workflows': 'git-branch',        // Workflows (blue)
  'workflow-runs': 'play-circle',   // Runs (green)
  'approvals': 'user-check',        // Approvals
  'integrations': 'plug',           // Integrations (orange)
  'agents': 'bot',
  'models': 'database',
  'prompts': 'file-text',
  'users': 'users',
  'platform-roles': 'shield',       // Platform Roles (blue shield)
  'business-roles': 'user-cog',     // Business Roles (purple user-cog)
  'roles': 'shield',                // Legacy - defaults to shield
  'role-mappings': 'user-check',
  'settings': 'shield',
  'audit': 'scroll-text',           // Audit (gray scroll)
  'bu-overview': 'briefcase',
  'bu-departments': 'network',
};

/**
 * Get icon element for an account module
 * 
 * Usage:
 *   const icon = getAccountModuleIcon('business-units', 'h-3.5 w-3.5 text-purple-600');
 *   const buIcon = getAccountModuleIcon('bu-overview', 'h-4 w-4');
 * 
 * Note: Pass color classes in className for dynamic coloring
 */
export function getAccountModuleIcon(moduleId: string, className: string = "h-3.5 w-3.5"): React.ReactNode {
  const iconName = ACCOUNT_MODULE_ICONS[moduleId] || 'grid';
  return <PlaybookIcon name={iconName} className={className} />;
}

