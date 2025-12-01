/**
 * Playbook Design Tokens
 * 
 * Comprehensive design system for all playbook pages
 * Ensures consistency across Insights, List, Upload, Ask pages
 */

export const playbookTokens = {
  // SPACING & LAYOUT
  spacing: {
    // Page container
    page: {
      padding: 'px-6 py-4',
      maxWidth: 'max-w-7xl mx-auto',
      gap: 'space-y-4',
    },
    // Section spacing
    section: {
      gap: 'space-y-3',
      padding: 'p-4',
      paddingCompact: 'p-3',
    },
    // Card spacing
    card: {
      padding: 'p-3',
      paddingLarge: 'p-4',
      gap: 'gap-2',
      gapLarge: 'gap-3',
    },
    // Grid spacing
    grid: {
      gap: 'gap-4',
      gapCompact: 'gap-3',
    },
  },

  // TYPOGRAPHY
  typography: {
    // Section headers - Compact and clean
    sectionTitle: 'text-base font-semibold text-foreground tracking-tight',
    sectionSubtitle: 'text-xs text-muted-foreground/80',
    
    // Card headers - Enhanced
    cardTitle: 'text-base font-semibold text-foreground',
    cardSubtitle: 'text-sm text-muted-foreground',
    
    // Metrics - Compact but readable
    metricLabel: 'text-xs font-medium text-muted-foreground uppercase tracking-wide',
    metricValue: 'text-2xl font-bold text-foreground tracking-tight',
    metricValueLarge: 'text-3xl font-bold text-foreground tracking-tight',
    metricSubtext: 'text-xs text-muted-foreground',
    
    // Trends - Compact
    trendPositive: 'text-xs font-semibold text-emerald-600',
    trendNegative: 'text-xs font-semibold text-red-600',
    trendNeutral: 'text-xs font-semibold text-muted-foreground',
  },

  // CARDS & CONTAINERS
  cards: {
    // Primary section card (Key Metrics, Workflow Insights) - Enhanced with gradient
    primary: 'p-4 border-l-4 shadow-lg hover:shadow-xl transition-all duration-300 rounded-lg bg-gradient-to-br from-card to-card/80 backdrop-blur-sm',
    
    // Secondary section card (AI Recommendations) - Enhanced with gradient
    secondary: 'p-4 border-l-4 shadow-lg rounded-lg bg-gradient-to-br from-card to-card/80 backdrop-blur-sm',
    
    // Metric card (nested inside primary) - Compact with better styling
    metric: 'p-3 rounded-lg border border-border/30 bg-gradient-to-br from-background to-muted/20 hover:border-primary/40 hover:bg-gradient-to-br hover:from-primary/5 hover:to-primary/10 hover:shadow-md hover:scale-[1.01] transition-all duration-300 cursor-pointer group',
    
    // Workflow card (clickable action cards) - Enhanced with gradient and better effects
    workflow: 'p-4 rounded-xl border border-border/30 bg-gradient-to-br from-background to-muted/20 hover:shadow-xl hover:scale-[1.03] hover:border-primary/40 hover:bg-gradient-to-br hover:from-primary/5 hover:to-primary/10 transition-all duration-300 cursor-pointer group relative overflow-hidden',
    
    // Recommendation card - Enhanced with gradient
    recommendation: 'flex items-start gap-3 p-4 rounded-xl bg-gradient-to-br from-background/90 to-muted/20 border border-border/30 hover:bg-gradient-to-br hover:from-primary/5 hover:to-primary/10 hover:shadow-lg hover:scale-[1.02] hover:border-primary/40 transition-all duration-300 cursor-pointer group',
  },

  // ICONS & VISUAL ELEMENTS
  icons: {
    // Section icon container - Enhanced with gradient background
    sectionIcon: 'p-3 rounded-xl border border-border/30 bg-gradient-to-br from-primary/10 to-primary/5 shadow-sm',
    
    // Metric icon container - Enhanced
    metricIcon: 'p-2 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5',
    
    // Workflow icon - Enhanced size
    workflowIcon: 'h-5 w-5',
    
    // Section header icon - Enhanced size
    headerIcon: 'h-6 w-6',
    
    // Recommendation icon - Enhanced size
    recommendationIcon: 'h-4 w-4',
    
    // Arrow indicator - Enhanced
    arrow: 'h-4 w-4 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300',
  },

  // PROGRESS BARS
  progressBar: {
    // Container - Enhanced with better styling
    track: 'w-full bg-muted/30 rounded-full h-3 shadow-inner border border-border/20',
    
    // Fill bar - Enhanced with gradient
    fill: 'h-3 rounded-full transition-all duration-700 ease-out shadow-lg bg-gradient-to-r from-primary to-primary/80',
    
    // Small variant - Enhanced
    trackSmall: 'w-full bg-muted/30 rounded-full h-2 shadow-inner border border-border/20',
    fillSmall: 'h-2 rounded-full transition-all duration-700 ease-out shadow-md bg-gradient-to-r from-primary to-primary/80',
  },

  // BADGES & STATUS INDICATORS
  badges: {
    // Status badge - Compact
    status: 'text-xs px-2.5 py-1 rounded-full font-medium shadow-sm border',
    
    // Pulse indicator (activity) - Compact
    pulseGreen: 'w-1.5 h-1.5 rounded-full bg-emerald-500 group-hover:animate-pulse shadow-sm',
    pulseAmber: 'w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shadow-sm',
    pulseBlue: 'w-1.5 h-1.5 rounded-full bg-blue-500 group-hover:animate-pulse shadow-sm',
    pulseRed: 'w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-sm',
  },

  // STATUS COLORS (consistent across app)
  status: {
    // Approved - Green
    approved: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
      text: 'text-emerald-700 dark:text-emerald-400',
      border: 'border-emerald-200 dark:border-emerald-800',
      icon: 'text-emerald-600 dark:text-emerald-400',
      gradient: 'bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30',
    },
    
    // Rejected - Red
    rejected: {
      bg: 'bg-red-50 dark:bg-red-950/30',
      text: 'text-red-700 dark:text-red-400',
      border: 'border-red-200 dark:border-red-800',
      icon: 'text-red-600 dark:text-red-400',
      gradient: 'bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950/30 dark:to-rose-950/30',
    },
    
    // Pending/Awaiting Approval - Violet (distinct from blue "View Proposal" button)
    pending: {
      bg: 'bg-violet-50 dark:bg-violet-950/30',
      text: 'text-violet-700 dark:text-violet-400',
      border: 'border-violet-200 dark:border-violet-800',
      icon: 'text-violet-600 dark:text-violet-400',
      gradient: 'bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30',
    },
    
    // Hold - Amber/Orange
    hold: {
      bg: 'bg-amber-50 dark:bg-amber-950/30',
      text: 'text-amber-700 dark:text-amber-400',
      border: 'border-amber-200 dark:border-amber-800',
      icon: 'text-amber-600 dark:text-amber-400',
      gradient: 'bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30',
    },
    
    // Draft - Gray
    draft: {
      bg: 'bg-slate-50 dark:bg-slate-950/30',
      text: 'text-slate-700 dark:text-slate-400',
      border: 'border-slate-200 dark:border-slate-800',
      icon: 'text-slate-600 dark:text-slate-400',
      gradient: 'bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-950/30 dark:to-gray-950/30',
    },
    
    // In Progress - Purple
    inProgress: {
      bg: 'bg-purple-50 dark:bg-purple-950/30',
      text: 'text-purple-700 dark:text-purple-400',
      border: 'border-purple-200 dark:border-purple-800',
      icon: 'text-purple-600 dark:text-purple-400',
      gradient: 'bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950/30 dark:to-violet-950/30',
    },
  },

  // GRADIENTS
  gradients: {
    // AI Recommendations
    aiRecommendations: 'bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/30 dark:to-blue-950/30',
    
    // Success/positive
    success: 'bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30',
    
    // Warning
    warning: 'bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30',
    
    // Info
    info: 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30',
  },

  // HOVER EFFECTS
  hover: {
    // Card lift
    lift: 'hover:shadow-lg hover:scale-[1.02] transition-all',
    
    // Subtle highlight
    highlight: 'hover:bg-muted/40 transition-all',
    
    // Shadow only
    shadow: 'hover:shadow-md transition-shadow',
    
    // Border highlight
    border: 'hover:border-primary/20 transition-colors',
  },

  // ANIMATIONS
  animations: {
    // Fade in on load
    fadeIn: 'animate-in fade-in slide-in-from-bottom-4 duration-500',
    
    // Stagger delays for multiple cards
    delay100: 'animation-delay-100',
    delay200: 'animation-delay-200',
    delay300: 'animation-delay-300',
    
    // Pulse
    pulse: 'animate-pulse',
    
    // Smooth transitions
    smooth: 'transition-all duration-300 ease-out',
    smoothSlow: 'transition-all duration-500 ease-out',
  },

  // BORDERS
  borders: {
    // Left accent border
    accentLeft: 'border-l-4',
    
    // All sides
    default: 'border border-border/50',
    
    // Hover state
    hover: 'hover:border-border',
  },

  // RESPONSIVE GRIDS
  grids: {
    // Metrics grid (2 cols on mobile, 4 on desktop)
    metrics: 'grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    
    // Workflow grid (1 col on mobile, 2 on tablet, 4 on desktop)
    workflow: 'grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
    
    // Recommendations (stacked on mobile, 3 cols on desktop)
    recommendations: 'grid gap-3 grid-cols-1 md:grid-cols-3',
    
    // 2-column layout
    twoColumn: 'grid gap-4 grid-cols-1 lg:grid-cols-2',
  },
};

/**
 * Helper function to get playbook-colored background
 */
export const getPlaybookBg = (color: string, opacity: number = 10) => ({
  backgroundColor: `${color}${opacity.toString(16).padStart(2, '0')}`,
});

/**
 * Helper function to get playbook-colored border
 */
export const getPlaybookBorder = (color: string, opacity: number = 20) => ({
  borderColor: `${color}${opacity.toString(16).padStart(2, '0')}`,
});

/**
 * Helper function to get progress bar with glow
 */
export const getProgressBarStyle = (color: string, width: number) => ({
  width: `${width}%`,
  backgroundColor: color,
  boxShadow: `0 0 12px ${color}40`,
});

/**
 * Helper function to combine classNames conditionally
 * Note: If cn is already available from utils, use that instead
 */
export const cnPlaybook = (...classes: (string | undefined | null | false)[]) => {
  return classes.filter(Boolean).join(' ');
};

/**
 * Helper function to get consistent status styling
 * Usage: getStatusStyle('approved'), getStatusStyle('pending'), etc.
 */
export const getStatusStyle = (status: string) => {
  const normalizedStatus = status.toLowerCase().replace(/[_\s]/g, '');
  
  // Map various status strings to our predefined status colors
  if (normalizedStatus.includes('approved') || normalizedStatus === 'approved') {
    return playbookTokens.status.approved;
  }
  if (normalizedStatus.includes('reject') || normalizedStatus === 'rejected') {
    return playbookTokens.status.rejected;
  }
  if (normalizedStatus.includes('pending') || normalizedStatus === 'pending' || normalizedStatus === 'submitted') {
    return playbookTokens.status.pending;
  }
  if (normalizedStatus.includes('hold') || normalizedStatus === 'onhold' || normalizedStatus === 'hold') {
    return playbookTokens.status.hold;
  }
  if (normalizedStatus.includes('draft') || normalizedStatus === 'draft') {
    return playbookTokens.status.draft;
  }
  if (normalizedStatus.includes('progress') || normalizedStatus === 'inprogress') {
    return playbookTokens.status.inProgress;
  }
  
  // Default to draft styling for unknown statuses
  return playbookTokens.status.draft;
};

