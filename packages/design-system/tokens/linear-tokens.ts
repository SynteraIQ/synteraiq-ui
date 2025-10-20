/**
 * Linear-Style Design Tokens
 * 
 * MANDATORY tokens for the entire application.
 * ALL components must use these tokens for consistency.
 * 
 * Covers: Navigation, Tables, Forms, Buttons, Typography, Spacing
 */

export const linearTokens = {
  // ============================================================================
  // NAVIGATION
  // ============================================================================
  
  nav: {
    // Left Navigation (Sidebar)
    leftNav: {
      width: "240px",
      widthCollapsed: "60px",
      
      // Container
      container: "h-screen bg-card border-r border-border/40",
      
      // Header (Logo area)
      header: {
        container: "h-14 px-4 flex items-center justify-between border-b border-border/40",
        logo: "text-base font-semibold",
        collapseButton: "h-7 w-7 p-0 hover:bg-muted"
      },
      
      // Navigation items
      item: {
        container: "px-3 py-1.5 mx-2 rounded-md flex items-center gap-2 text-sm transition-colors cursor-pointer",
        inactive: "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
        active: "bg-muted text-foreground font-medium",
        icon: "h-4 w-4 flex-shrink-0",
        label: "truncate",
        badge: "ml-auto text-xs px-1.5 py-0.5 rounded bg-muted-foreground/10"
      },
      
      // Sub-items (nested)
      subItem: {
        container: "px-3 py-1 mx-2 ml-6 rounded-md flex items-center gap-2 text-sm transition-colors cursor-pointer",
        inactive: "text-muted-foreground/80 hover:bg-muted/30 hover:text-foreground",
        active: "bg-muted/50 text-foreground font-medium",
        dot: "h-1 w-1 rounded-full bg-muted-foreground/40"
      },
      
      // Section headers
      section: {
        header: "px-4 py-2 text-xs font-medium text-muted-foreground/60 uppercase tracking-wide",
        divider: "mx-4 my-2 border-t border-border/40"
      },
      
      // Footer (user menu)
      footer: {
        container: "p-3 border-t border-border/40",
        userButton: "w-full p-2 rounded-md flex items-center gap-2 hover:bg-muted/50 transition-colors",
        avatar: "h-7 w-7 rounded-full bg-muted/60 flex items-center justify-center",
        avatarText: "text-xs font-medium text-muted-foreground",
        userName: "text-sm font-medium truncate",
        userEmail: "text-xs text-muted-foreground/70 truncate"
      }
    },
    
    // Top Bar
    topBar: {
      container: "h-14 border-b border-border/40 bg-background px-4 flex items-center justify-between",
      
      // Left side (breadcrumbs/title)
      left: {
        container: "flex items-center gap-3",
        backButton: "h-8 w-8 p-0 hover:bg-muted",
        backIcon: "h-4 w-4 text-muted-foreground",
        title: "text-base font-semibold",
        breadcrumb: "text-sm text-muted-foreground",
        separator: "text-muted-foreground/40"
      },
      
      // Right side (search, actions, user)
      right: {
        container: "flex items-center gap-2",
        searchWrapper: "relative w-64",
        searchIcon: "absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50",
        searchInput: "pl-8 h-8 text-sm border-border/40",
        actionButton: "h-8 w-8 p-0 hover:bg-muted",
        actionIcon: "h-4 w-4 text-muted-foreground"
      }
    }
  },
  
  // ============================================================================
  // TABLES & LISTS
  // ============================================================================
  
  table: {
    // Container
    container: "px-6 py-4 space-y-3",
    
    // Search bar (for list pages)
    search: {
      wrapper: "relative max-w-md",
      icon: "absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50",
      input: "pl-8 h-8 text-sm border-border/40 focus-visible:ring-1"
    },
    
    // Row hover
    row: {
      base: "group transition-colors cursor-pointer",
      hover: "hover:bg-muted/30",
      selected: "bg-muted/50"
    },
    
    // ============================================================================
    // ACTIONS - Two patterns based on table type
    // ============================================================================
    // 
    // PATTERN 1 - Hover Actions (Simple CRUD tables):
    //   Use for: Departments, Users, Roles, Organizations
    //   Container: containerHover or container (backward compatible)
    //   Why: Reduces visual clutter, actions are secondary
    //   Example: Edit/Delete icons appear on row hover
    //
    // PATTERN 2 - Always Visible Actions (Workflow tables):
    //   Use for: Proposals, Approvals, Tasks, Projects
    //   Container: containerVisible
    //   Why: Actions are PRIMARY, need immediate visibility
    //   Example: Review/Approve buttons always shown
    // ============================================================================
    
    actions: {
      // For simple CRUD (hide on hover)
      containerHover: "flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity",
      
      // For workflow/actionable items (always visible)
      containerVisible: "flex items-center justify-end gap-0.5",
      
      // Shared action button styles
      button: "h-7 w-7 p-0 hover:bg-muted",
      icon: "h-3.5 w-3.5 text-muted-foreground",
      deleteButton: "h-7 w-7 p-0 hover:bg-destructive/10 hover:text-destructive",
      disabledButton: "opacity-30 cursor-not-allowed",
      
      // Backward compatibility (defaults to hover)
      container: "flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
    },
    
    // Prominent Actions (ALWAYS visible - for important/contextual actions)
    // Use this for workflow items, approvals, or actions that need attention
    prominentActions: {
      container: "flex items-center justify-end gap-1",
      
      // Primary action (e.g., Approve, Review, Edit)
      primary: {
        base: "h-7 px-2.5 text-xs font-medium",
        icon: "h-3 w-3 mr-1"
      },
      
      // Secondary action (e.g., Ask, View Details)
      secondary: {
        base: "h-7 w-7 p-0 hover:bg-muted",
        icon: "h-3.5 w-3.5 text-muted-foreground"
      },
      
      // Status-based colors for contextual actions
      colors: {
        // Urgent/Pending - Amber (needs attention)
        urgent: "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100",
        // Approved - Emerald (positive action)
        approved: "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100",
        // Draft - Gray (neutral action)
        draft: "bg-muted text-foreground border border-border hover:bg-muted/80",
        // Info - Blue (informational)
        info: "bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100",
      }
    },
    
    // Column types
    column: {
      // Icon + text (primary column)
      iconText: {
        container: "flex items-center gap-2.5",
        iconWrapper: "flex-shrink-0 w-5 h-5 rounded flex items-center justify-center bg-muted/50",
        icon: "h-3 w-3 text-muted-foreground",
        avatar: "flex-shrink-0 w-7 h-7 rounded-full bg-muted/60 flex items-center justify-center",
        avatarText: "text-xs font-medium text-muted-foreground",
        textContainer: "min-w-0",
        primary: "font-medium text-sm truncate",
        secondary: "text-xs text-muted-foreground/70 truncate"
      },
      
      // Simple text
      text: {
        primary: "text-sm text-foreground/80",
        secondary: "text-xs text-muted-foreground",
        empty: "text-xs text-muted-foreground/60 italic"
      },
      
      // Icon + number
      iconNumber: {
        container: "flex items-center gap-1.5",
        icon: "h-3.5 w-3.5 text-muted-foreground/50",
        number: "text-sm text-foreground/80"
      },
      
      // Multiple items list
      list: {
        container: "flex flex-wrap gap-1",
        item: "text-sm text-foreground/80",
        separator: ", ",
        more: "text-xs text-muted-foreground"
      }
    },
    
    // Column widths
    widths: {
      primary: 'auto',
      secondary: '200px',
      small: '120px',
      actions: '80px'
    }
  },
  
  // ============================================================================
  // FORMS & DIALOGS
  // ============================================================================
  
  dialog: {
    content: "sm:max-w-[480px]",
    header: "pb-4 border-b",
    title: "text-base font-semibold",
    description: "text-sm text-muted-foreground",
    form: "space-y-4 pt-4",
    
    field: {
      container: "space-y-1.5",
      label: "text-xs font-medium text-muted-foreground uppercase tracking-wide",
      input: "h-9 text-sm",
      textarea: "text-sm resize-none",
      select: "h-9 text-sm"
    },
    
    // Footer: ALWAYS Cancel (left) + Primary action (right)
    // Use DialogFooter component or this token directly
    // Button order is CRITICAL for consistency
    footer: "flex items-center justify-between pt-4 gap-2",
    cancelButton: "h-9 text-sm",
    submitButton: "h-9 text-sm"
  },
  
  // ============================================================================
  // BUTTONS
  // ============================================================================
  
  button: {
    // Primary action (Add, Create, Submit)
    primary: {
      base: "h-8",
      icon: "h-3 w-3 mr-1"
    },
    
    // Secondary action (Cancel, Back)
    secondary: {
      base: "h-8",
      icon: "h-3 w-3"
    },
    
    // Icon-only buttons
    iconOnly: {
      default: "h-8 w-8 p-0",
      small: "h-7 w-7 p-0",
      icon: "h-4 w-4"
    }
  },
  
  // ============================================================================
  // TYPOGRAPHY
  // ============================================================================
  
  text: {
    // Page titles
    pageTitle: "text-2xl font-semibold",
    pageSubtitle: "text-sm text-muted-foreground",
    
    // Section headers
    sectionHeader: "text-sm font-medium text-muted-foreground uppercase tracking-wide",
    sectionSubtext: "text-xs text-muted-foreground/60",
    
    // Card titles
    cardTitle: "text-sm font-semibold",
    cardSubtitle: "text-xs text-muted-foreground",
    
    // Body text
    body: {
      primary: "text-sm text-foreground",
      secondary: "text-sm text-muted-foreground",
      small: "text-xs text-muted-foreground"
    },
    
    // Placeholders (empty states)
    placeholder: "text-xs text-muted-foreground/60 italic",
    
    // Labels
    label: {
      default: "text-xs font-medium text-muted-foreground uppercase tracking-wide",
      normal: "text-sm font-medium"
    }
  },
  
  // ============================================================================
  // SPACING
  // ============================================================================
  
  spacing: {
    page: {
      padding: "px-6 py-4",
      gap: "space-y-3",
      maxWidth: "max-w-7xl mx-auto"
    },
    
    section: {
      gap: "space-y-2",
      marginBottom: "mb-4"
    },
    
    card: {
      padding: "p-4",
      gap: "space-y-2"
    }
  },
  
  // ============================================================================
  // INSIGHTS & CARDS
  // ============================================================================
  
  insights: {
    // Page layout
    container: "px-6 py-4 space-y-4",
    
    // Section headers
    section: {
      header: "text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3",
      subtext: "text-xs text-muted-foreground/60 mt-1"
    },
    
    // Metric cards (stats)
    metricCard: {
      container: "p-3 rounded-lg border border-border/40 bg-card hover:border-border transition-colors",
      content: "flex items-center justify-between",
      
      text: {
        container: "space-y-1",
        label: "text-xs text-muted-foreground uppercase tracking-wide",
        value: "text-2xl font-semibold text-foreground",
        subtext: "text-xs text-muted-foreground"
      },
      
      icon: {
        wrapper: "flex-shrink-0",
        icon: "h-8 w-8", // With opacity applied inline
      }
    },
    
    // Playbook/feature cards
    playbookCard: {
      // Base card (with dynamic border color)
      container: "p-4 rounded-lg border bg-card hover:shadow-sm transition-all duration-200 cursor-pointer group",
      
      header: {
        container: "flex items-center gap-3 mb-4",
        iconWrapper: "p-2 rounded-md", // Background color applied inline
        icon: "h-4 w-4", // Color applied via wrapper span
        title: "text-sm font-semibold text-foreground",
        arrowIcon: "h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors"
      },
      
      metrics: {
        container: "space-y-2",
        row: "flex items-center justify-between text-sm",
        label: "text-muted-foreground",
        value: "font-medium"
      }
    },
    
    // Info/status cards
    statusCard: {
      container: "p-4 rounded-lg border bg-card",
      title: "text-sm font-medium mb-2",
      description: "text-xs text-muted-foreground",
      list: "space-y-1.5 mt-3"
    }
  },
  
  // ============================================================================
  // SIDEBARS (IQ Panel right sidebar)
  // ============================================================================
  
  sidebar: {
    // Container
    container: "space-y-4 p-4",
    
    // Section within sidebar
    section: {
      container: "space-y-3",
      header: "text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2",
      divider: "border-b border-border/30 my-4"
    },
    
    // Metric/Status cards in sidebar
    metricCard: {
      // Base card (clickable for filtering)
      base: "p-3 rounded-lg border border-border/40 bg-card hover:border-border hover:shadow-sm transition-all cursor-pointer",
      selected: "ring-2 ring-primary border-primary",
      
      // Content layout
      header: "flex items-center justify-between mb-2",
      icon: "h-4 w-4 text-muted-foreground",
      label: "text-xs text-muted-foreground uppercase tracking-wide",
      value: "text-2xl font-semibold text-foreground",
      subtext: "text-xs text-muted-foreground mt-1",
      
      // Status-specific (optional colored accents)
      statusAccent: "absolute top-0 left-0 w-1 h-full rounded-l-lg" // Use with bg-color
    },
    
    // Info/Help cards
    infoCard: {
      container: "p-3 rounded-lg border bg-muted/30",
      text: "text-xs text-muted-foreground"
    }
  },
  
  // ============================================================================
  // STATES
  // ============================================================================
  
  state: {
    empty: {
      container: "flex flex-col items-center justify-center py-12 text-center",
      icon: "h-12 w-12 text-muted-foreground/30 mb-4",
      title: "text-sm font-medium text-foreground/80 mb-1",
      description: "text-xs text-muted-foreground"
    },
    
    error: {
      container: "p-12 text-center",
      wrapper: "flex flex-col items-center gap-3",
      iconWrapper: "p-3 rounded-full bg-destructive/10",
      icon: "h-6 w-6 text-destructive",
      title: "font-medium text-sm mb-1",
      description: "text-xs text-muted-foreground",
      button: "mt-2"
    },
    
    loading: {
      spinner: "h-5 w-5 animate-spin text-muted-foreground",
      text: "text-sm text-muted-foreground"
    }
  }
} as const;

// Re-export for backward compatibility
export const linearTableStyles = {
  ...linearTokens.table,
  dialog: linearTokens.dialog,
  header: {
    ...linearTokens.table,
    addButton: linearTokens.button.primary.base,
    addIcon: linearTokens.button.primary.icon
  },
  columnWidths: linearTokens.table.widths
} as const;

/**
 * Utility to combine token classes
 * Note: Also available from '@synteraiq/design-system' (utils/cn)
 */
export function combineClasses(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(' ');
}

