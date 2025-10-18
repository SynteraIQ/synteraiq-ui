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
    // Section headers - Enhanced with better sizing
    sectionTitle: 'text-lg font-bold text-foreground tracking-tight',
    sectionSubtitle: 'text-sm text-muted-foreground/80',
    
    // Card headers - Enhanced
    cardTitle: 'text-base font-semibold text-foreground',
    cardSubtitle: 'text-sm text-muted-foreground',
    
    // Metrics - Enhanced with larger, more prominent text
    metricLabel: 'text-sm font-medium text-muted-foreground',
    metricValue: 'text-3xl font-bold text-foreground tracking-tight',
    metricValueLarge: 'text-4xl font-bold text-foreground tracking-tight',
    metricSubtext: 'text-sm text-muted-foreground',
    
    // Trends - Enhanced
    trendPositive: 'text-sm font-semibold text-emerald-600',
    trendNegative: 'text-sm font-semibold text-red-600',
    trendNeutral: 'text-sm font-semibold text-muted-foreground',
  },

  // CARDS & CONTAINERS
  cards: {
    // Primary section card (Key Metrics, Workflow Insights) - Enhanced with gradient
    primary: 'p-5 border-l-4 shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl bg-gradient-to-br from-card to-card/80 backdrop-blur-sm',
    
    // Secondary section card (AI Recommendations) - Enhanced with gradient
    secondary: 'p-5 border-l-4 shadow-lg rounded-xl bg-gradient-to-br from-card to-card/80 backdrop-blur-sm',
    
    // Metric card (nested inside primary) - Enhanced with better styling
    metric: 'p-4 rounded-xl border border-border/30 bg-gradient-to-br from-background to-muted/20 hover:border-primary/40 hover:bg-gradient-to-br hover:from-primary/5 hover:to-primary/10 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer group',
    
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
    // Status badge - Enhanced
    status: 'text-sm px-3 py-1.5 rounded-full font-semibold shadow-md border',
    
    // Pulse indicator (activity) - Enhanced
    pulseGreen: 'w-2 h-2 rounded-full bg-emerald-500 group-hover:animate-pulse shadow-sm',
    pulseAmber: 'w-2 h-2 rounded-full bg-amber-500 animate-pulse shadow-sm',
    pulseBlue: 'w-2 h-2 rounded-full bg-blue-500 group-hover:animate-pulse shadow-sm',
    pulseRed: 'w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-sm',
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

