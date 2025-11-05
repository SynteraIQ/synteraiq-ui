/**
 * SubNav Design Tokens
 *
 * Defines spacing, sizing, and styling constants for SubNav components
 * Aligned with PlaybookSubNav's compact, refined aesthetic
 */

export const subNavTokens = {
  /**
   * Compact variant - Matches PlaybookSubNav style
   * Used for: Access Control, Playbook pages, tight layouts
   */
  compact: {
    container: {
      height: 'h-6',
      paddingX: 'pl-0 pr-6',
      paddingY: 'py-0',
      marginTop: '-mt-1',
      border: 'border-b border-border/30',
      background: 'bg-background',
      width: 'w-full',
    },
    nav: {
      gap: 'gap-0.5',
      display: 'flex items-center',
    },
    button: {
      height: 'h-5',
      paddingX: 'px-2',
      borderRadius: 'rounded-sm',
      fontSize: 'text-[13px]',
      fontWeight: 'font-medium',
      transition: 'transition-colors duration-150',
      display: 'flex items-center gap-1',
    },
    states: {
      default: 'text-muted-foreground hover:bg-muted/50',
      active: 'bg-muted/70',
      hover: 'hover:bg-muted/50',
    },
  },

  /**
   * Default variant - Current SubNav style
   * Used for: Settings, general navigation, spacious layouts
   */
  default: {
    container: {
      height: 'auto',
      paddingX: 'px-6',
      paddingY: 'py-2',
      marginTop: '',
      border: 'border-b border-border/60',
      background: 'bg-background',
      width: '',
    },
    nav: {
      gap: 'gap-1.5',
      display: 'flex items-center',
    },
    button: {
      height: '',
      paddingX: 'px-3.5',
      borderRadius: '',
      fontSize: 'text-xs',
      fontWeight: 'font-medium',
      transition: 'transition-all',
      display: '',
    },
    states: {
      default: 'hover:bg-accent/50 text-muted-foreground hover:text-foreground',
      active: 'shadow-sm',
      hover: 'hover:bg-accent/50',
    },
  },
} as const;

/**
 * Accent color configuration for themed SubNavs
 * Allows custom branding (e.g., purple for Access Control, green for playbook)
 */
export const subNavAccents = {
  /**
   * Access Control theme - Purple accent
   */
  accessControl: {
    color: '#8b5cf6', // purple-600
    activeBackground: (color: string) => `${color}15`, // 15% opacity
    activeBackgroundHover: (color: string) => `${color}20`, // 20% opacity
  },

  /**
   * Playbook theme - Uses playbook.color prop
   */
  playbook: {
    color: '', // Provided dynamically
    activeBackground: (color: string) => `${color}15`,
    activeBackgroundHover: (color: string) => `${color}20`,
  },

  /**
   * Default theme - No accent color
   */
  default: {
    color: '',
    activeBackground: () => '',
    activeBackgroundHover: () => '',
  },
} as const;

/**
 * Helper to get token classes for a variant
 */
export function getSubNavClasses(variant: 'compact' | 'default' = 'default') {
  const tokens = subNavTokens[variant];

  return {
    container: Object.values(tokens.container).filter(Boolean).join(' '),
    nav: tokens.nav.display + ' ' + tokens.nav.gap,
    button: [
      tokens.button.height,
      tokens.button.paddingX,
      tokens.button.borderRadius,
      tokens.button.fontSize,
      tokens.button.fontWeight,
      tokens.button.transition,
      tokens.button.display,
    ].filter(Boolean).join(' '),
    buttonDefault: tokens.states.default,
    buttonActive: tokens.states.active,
  };
}
