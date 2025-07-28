/**
 * SynterAIQ Design System Tokens
 * 
 * Centralized design tokens for consistent theming across the application.
 * These tokens are used by components and can be extended by UX designers.
 */

// Color Palette
export const colors = {
  // Primary Brand Colors
  primary: {
    50: 'hsl(213, 96%, 95%)',
    100: 'hsl(213, 94%, 90%)',
    200: 'hsl(213, 93%, 80%)',
    300: 'hsl(213, 93%, 70%)',
    400: 'hsl(213, 93%, 65%)',
    500: 'hsl(217, 91%, 60%)', // Primary brand color
    600: 'hsl(221, 83%, 53%)',
    700: 'hsl(224, 76%, 48%)',
    800: 'hsl(226, 71%, 40%)',
    900: 'hsl(224, 64%, 33%)',
  },
  
  // Neutral Colors
  neutral: {
    0: 'hsl(0, 0%, 100%)', // Pure white
    50: 'hsl(210, 20%, 98%)',
    100: 'hsl(220, 14%, 96%)',
    200: 'hsl(220, 13%, 91%)',
    300: 'hsl(220, 9%, 46%)',
    400: 'hsl(215, 14%, 34%)',
    500: 'hsl(0, 0%, 20%)',
    900: 'hsl(0, 0%, 9%)', // Dark background
  },

  // Semantic Colors
  semantic: {
    success: 'hsl(142, 71%, 45%)',
    warning: 'hsl(38, 92%, 50%)',
    error: 'hsl(0, 84%, 60%)',
    info: 'hsl(217, 91%, 60%)',
  },

  // Surface Colors
  surface: {
    background: 'hsl(0, 0%, 100%)',
    backgroundDark: 'hsl(0, 0%, 9%)',
    card: 'hsl(0, 0%, 100%)',
    cardDark: 'hsl(0, 0%, 15%)',
    input: 'hsl(220, 13%, 91%)',
    inputDark: 'hsl(0, 0%, 25%)',
  }
} as const;

// Typography Scale
export const typography = {
  fontFamily: {
    sans: ['Inter', 'sans-serif'],
    serif: ['Source Serif 4', 'serif'],
    mono: ['JetBrains Mono', 'monospace'],
  },
  
  fontSize: {
    xs: ['0.75rem', { lineHeight: '1rem' }],      // 12px
    sm: ['0.875rem', { lineHeight: '1.25rem' }],  // 14px
    base: ['1rem', { lineHeight: '1.5rem' }],     // 16px
    lg: ['1.125rem', { lineHeight: '1.75rem' }],  // 18px
    xl: ['1.25rem', { lineHeight: '1.75rem' }],   // 20px
    '2xl': ['1.5rem', { lineHeight: '2rem' }],    // 24px
    '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px
    '4xl': ['2.25rem', { lineHeight: '2.5rem' }], // 36px
  },
  
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  
  letterSpacing: {
    tight: '-0.025em',
    normal: '0em',
    wide: '0.025em',
  }
} as const;

// Spacing Scale (based on 4px grid)
export const spacing = {
  0: '0px',
  1: '0.25rem',   // 4px
  2: '0.5rem',    // 8px
  3: '0.75rem',   // 12px
  4: '1rem',      // 16px
  5: '1.25rem',   // 20px
  6: '1.5rem',    // 24px
  8: '2rem',      // 32px
  10: '2.5rem',   // 40px
  12: '3rem',     // 48px
  16: '4rem',     // 64px
  20: '5rem',     // 80px
  24: '6rem',     // 96px
  32: '8rem',     // 128px
} as const;

// Border Radius
export const borderRadius = {
  none: '0px',
  sm: '0.125rem',   // 2px
  base: '0.25rem',  // 4px
  md: '0.375rem',   // 6px
  lg: '0.5rem',     // 8px
  xl: '0.75rem',    // 12px
  '2xl': '1rem',    // 16px
  full: '9999px',
} as const;

// Shadows
export const shadows = {
  xs: '0 1px 3px 0px hsl(0 0% 0% / 0.05)',
  sm: '0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10)',
  base: '0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10)',
  md: '0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 2px 4px -1px hsl(0 0% 0% / 0.10)',
  lg: '0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 4px 6px -1px hsl(0 0% 0% / 0.10)',
  xl: '0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 8px 10px -1px hsl(0 0% 0% / 0.10)',
  '2xl': '0 1px 3px 0px hsl(0 0% 0% / 0.25)',
} as const;

// Animation & Transitions
export const animations = {
  transition: {
    fast: '150ms ease',
    base: '200ms ease',
    slow: '300ms ease',
  },
  
  easing: {
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  }
} as const;

// Breakpoints for responsive design
export const breakpoints = {
  xs: '475px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

// Z-index scale
export const zIndex = {
  hide: -1,
  auto: 'auto',
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modal: 1040,
  popover: 1050,
  tooltip: 1060,
  toast: 1070,
} as const;

// Component-specific tokens
export const components = {
  button: {
    height: {
      sm: '2rem',     // 32px
      base: '2.25rem', // 36px
      lg: '2.5rem',   // 40px
    },
    padding: {
      sm: '0.5rem 0.75rem',
      base: '0.5rem 1rem',
      lg: '0.625rem 1.5rem',
    }
  },
  
  input: {
    height: {
      sm: '2rem',     // 32px
      base: '2.25rem', // 36px
      lg: '2.75rem',  // 44px
    }
  },
  
  card: {
    padding: '1.5rem',
    borderRadius: '0.75rem',
  }
} as const;

// Export all tokens as a single object for easy importing
export const designTokens = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animations,
  breakpoints,
  zIndex,
  components,
} as const;

// Type definitions for better TypeScript support
export type ColorScale = keyof typeof colors;
export type SpacingScale = keyof typeof spacing;
export type FontSize = keyof typeof typography.fontSize;
export type FontWeight = keyof typeof typography.fontWeight;
export type BorderRadius = keyof typeof borderRadius;
export type Shadow = keyof typeof shadows;
export type Breakpoint = keyof typeof breakpoints;