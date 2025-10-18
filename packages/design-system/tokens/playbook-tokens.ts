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
      padding: 'px-6 py-6',
      maxWidth: 'max-w-7xl mx-auto',
      gap: 'space-y-6',
    },
    // Section spacing
    section: {
      gap: 'space-y-4',
      padding: 'p-5',
      paddingCompact: 'p-4',
    },
    // Card spacing
    card: {
      padding: 'p-4',
      paddingLarge: 'p-5',
      gap: 'gap-3',
      gapLarge: 'gap-4',
    },
    // Grid spacing
    grid: {
      gap: 'gap-4',
      gapCompact: 'gap-3',
    },
  },

  // TYPOGRAPHY
  typography: {
    // Section headers
    sectionTitle: 'text-base font-semibold text-foreground',
    sectionSubtitle: 'text-sm text-muted-foreground',
    
    // Card headers
    cardTitle: 'text-sm font-semibold text-foreground',
    cardSubtitle: 'text-xs text-muted-foreground',
    
    // Metrics
    metricLabel: 'text-xs font-medium text-muted-foreground',
    metricValue: 'text-2xl font-bold text-foreground tracking-tight',
    metricValueLarge: 'text-3xl font-bold text-foreground tracking-tight',
    metricSubtext: 'text-xs text-muted-foreground',
    
    // Trends
    trendPositive: 'text-xs font-medium text-emerald-600',
    trendNegative: 'text-xs font-medium text-red-600',
    trendNeutral: 'text-xs font-medium text-muted-foreground',
  },

  // CARDS & CONTAINERS
  cards: {
    // Primary section card (Key Metrics, Workflow Insights)
    primary: 'p-5 border-l-4 shadow-sm hover:shadow-md transition-shadow rounded-lg bg-card',
    
    // Secondary section card (AI Recommendations)
    secondary: 'p-5 border-l-4 shadow-sm rounded-lg bg-card',
    
    // Metric card (nested inside primary)
    metric: 'p-3 rounded-lg border border-border/50 bg-card hover:border-border hover:bg-muted/20 hover:shadow-sm transition-all cursor-pointer',
    
    // Workflow card (clickable action cards)
    workflow: 'p-4 rounded-lg border border-border/50 bg-card hover:shadow-lg hover:scale-[1.02] hover:border-primary/20 transition-all cursor-pointer group relative overflow-hidden',
    
    // Recommendation card
    recommendation: 'flex items-start gap-3 p-3 rounded-lg bg-background/90 border border-border/30 hover:bg-background hover:shadow-md hover:scale-[1.01] transition-all cursor-pointer group',
  },

  // ICONS & VISUAL ELEMENTS
  icons: {
    // Section icon container
    sectionIcon: 'p-2.5 rounded-xl border border-border/30',
    
    // Metric icon container
    metricIcon: 'p-1.5 rounded-lg',
    
    // Workflow icon
    workflowIcon: 'h-4 w-4',
    
    // Section header icon
    headerIcon: 'h-5 w-5',
    
    // Recommendation icon
    recommendationIcon: 'h-3.5 w-3.5',
    
    // Arrow indicator
    arrow: 'h-3.5 w-3.5 text-muted-foreground/50 group-hover:text-muted-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all',
  },

  // PROGRESS BARS
  progressBar: {
    // Container
    track: 'w-full bg-muted/50 rounded-full h-2 shadow-inner',
    
    // Fill bar
    fill: 'h-2 rounded-full transition-all duration-500 shadow-sm',
    
    // Small variant
    trackSmall: 'w-full bg-muted/50 rounded-full h-1.5 shadow-inner',
    fillSmall: 'h-1.5 rounded-full transition-all duration-500',
  },

  // BADGES & STATUS INDICATORS
  badges: {
    // Status badge
    status: 'text-xs px-2.5 py-1 rounded-full font-medium shadow-sm',
    
    // Pulse indicator (activity)
    pulseGreen: 'w-1.5 h-1.5 rounded-full bg-emerald-500 group-hover:animate-pulse',
    pulseAmber: 'w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse',
    pulseBlue: 'w-1.5 h-1.5 rounded-full bg-blue-500 group-hover:animate-pulse',
    pulseRed: 'w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse',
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

