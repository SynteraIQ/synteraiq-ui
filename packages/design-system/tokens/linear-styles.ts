/**
 * Linear-style DataTable Design Tokens
 * 
 * Clean, minimal styling inspired by Linear app.
 * Use these tokens for consistent list/table UIs across the app.
 * 
 * IMPORTANT: All list pages MUST use these tokens for consistency.
 * DO NOT hardcode classes - always use linearTableStyles.
 */

export const linearTableStyles = {
  // Container
  container: "px-6 py-4 space-y-3",
  
  // Search bar
  search: {
    container: "flex gap-3 mb-3",
    wrapper: "relative flex-1 max-w-md",
    icon: "absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50",
    input: "pl-8 h-8 text-sm border-border/40 focus-visible:ring-1",
    placeholder: "Search..."
  },
  
  // Table row hover effect for actions
  row: {
    hover: "group hover:bg-muted/30 transition-colors cursor-pointer",
    selected: "bg-muted/50"
  },
  
  // Actions (show on hover - REQUIRED pattern)
  actions: {
    container: "flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity",
    button: "h-7 w-7 p-0 hover:bg-muted",
    icon: "h-3.5 w-3.5 text-muted-foreground",
    deleteButton: "h-7 w-7 p-0 hover:bg-destructive/10 hover:text-destructive",
    deleteIcon: "h-3.5 w-3.5 text-muted-foreground",
    // For disabled actions (e.g., cannot edit self)
    disabledButton: "opacity-30 cursor-not-allowed"
  },
  
  // Column content (MUST use these for all columns)
  column: {
    // Icon + text column (like name/user) - ALWAYS use for primary column
    iconText: {
      container: "flex items-center gap-2.5",
      iconWrapper: "flex-shrink-0 w-5 h-5 rounded flex items-center justify-center bg-muted/50",
      icon: "h-3 w-3 text-muted-foreground",
      // For avatars (users)
      avatar: "flex-shrink-0 w-7 h-7 rounded-full bg-muted/60 flex items-center justify-center",
      avatarText: "text-xs font-medium text-muted-foreground",
      textContainer: "min-w-0",
      primary: "font-medium text-sm truncate",
      secondary: "text-xs text-muted-foreground/70 truncate"
    },
    
    // Simple text column
    text: {
      primary: "text-sm text-foreground/80",
      secondary: "text-xs text-muted-foreground",
      // For empty states - ALWAYS italic and muted
      empty: "text-xs text-muted-foreground/60 italic"
    },
    
    // Icon + number (e.g., permissions count)
    iconNumber: {
      container: "flex items-center gap-1.5",
      icon: "h-3.5 w-3.5 text-muted-foreground/50",
      number: "text-sm text-foreground/80"
    },
    
    // Multiple items (e.g., roles list)
    list: {
      container: "flex flex-wrap gap-1",
      item: "text-sm text-foreground/80",
      separator: ", ",
      more: "text-xs text-muted-foreground" // For "+2" indicators
    }
  },
  
  // Header
  header: {
    container: "flex items-center justify-between mb-4",
    title: "text-lg font-semibold",
    actions: "flex items-center gap-2",
    // Primary action button (e.g., "Add Department")
    addButton: "h-8",
    addIcon: "h-3 w-3 mr-1"
  },
  
  // Empty state
  empty: {
    container: "flex flex-col items-center justify-center py-12 text-center",
    icon: "h-12 w-12 text-muted-foreground/30 mb-4",
    title: "text-sm font-medium text-foreground/80 mb-1",
    description: "text-xs text-muted-foreground"
  },
  
  // Error state
  error: {
    container: "p-12 text-center",
    wrapper: "flex flex-col items-center gap-3",
    iconWrapper: "p-3 rounded-full bg-destructive/10",
    icon: "h-6 w-6 text-destructive",
    title: "font-medium text-sm mb-1",
    description: "text-xs text-muted-foreground",
    button: "mt-2"
  },
  
  // Dialog/Form styles (Linear-inspired)
  dialog: {
    content: "sm:max-w-[480px]",
    header: "pb-4 border-b",
    title: "text-base font-semibold",
    form: "space-y-4 pt-4",
    
    field: {
      container: "space-y-1.5",
      label: "text-xs font-medium text-muted-foreground uppercase tracking-wide",
      input: "h-9 text-sm",
      textarea: "text-sm resize-none",
      select: "h-9 text-sm"
    },
    
    footer: "pt-4 gap-2 sm:gap-0",
    cancelButton: "h-9 text-sm",
    submitButton: "h-9 text-sm"
  },
  
  // Column widths (recommended)
  columnWidths: {
    // Primary column (name/title) - takes remaining space
    primary: 'auto',
    
    // Secondary columns (parent, organization, etc.)
    secondary: '200px',
    
    // Small columns (status, count)
    small: '120px',
    
    // Actions column (always at end)
    actions: '80px'
  }
} as const;

/**
 * Utility function to merge Linear table styles
 */
export function getLinearTableClass(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Example usage:
 * 
 * ```tsx
 * import { linearTableStyles } from '@synteraiq/design-system/linear-styles';
 * 
 * // Icon + text column
 * <div className={linearTableStyles.column.iconText.container}>
 *   <div className={linearTableStyles.column.iconText.iconWrapper}>
 *     <Icon className={linearTableStyles.column.iconText.icon} />
 *   </div>
 *   <div className={linearTableStyles.column.iconText.textContainer}>
 *     <p className={linearTableStyles.column.iconText.primary}>{name}</p>
 *     <p className={linearTableStyles.column.iconText.secondary}>{code}</p>
 *   </div>
 * </div>
 * 
 * // Actions (show on hover)
 * <div className={linearTableStyles.actions.container}>
 *   <Button className={linearTableStyles.actions.button}>
 *     <Edit2 className={linearTableStyles.actions.icon} />
 *   </Button>
 * </div>
 * 
 * // Empty placeholder
 * {!value && <span className={linearTableStyles.column.text.empty}>—</span>}
 * ```
 */

