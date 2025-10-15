/**
 * Authentication Pages Styling Configuration
 * 
 * Centralized styling for signin, signup, and other auth pages
 * to ensure consistency across the platform.
 */

export const authPageStyles = {
  /**
   * Background Configuration
   */
  background: {
    // Main gradient background
    gradient: {
      primary: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 25%, #f59e0b 50%, #10b981 75%, #3b82f6 100%)',
      // Custom primary color gradient (when account has custom branding)
      custom: (primaryColor: string) => 
        `linear-gradient(135deg, ${primaryColor}80 0%, ${primaryColor}70 25%, ${primaryColor}65 50%, #ec489980 75%, #3b82f670 100%)`
    },
    
    // Decorative background blobs
    blobs: {
      container: "absolute inset-0 overflow-hidden pointer-events-none",
      purple: "absolute -top-40 -right-40 w-96 h-96 bg-purple-400/50 rounded-full blur-3xl",
      pink: "absolute -bottom-40 -left-40 w-96 h-96 bg-pink-400/50 rounded-full blur-3xl",
      blue: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-400/40 rounded-full blur-3xl"
    }
  },

  /**
   * Card Configuration
   */
  card: {
    container: "w-full max-w-md relative z-10",
    main: "bg-white rounded-3xl shadow-2xl border-0 p-8 relative overflow-hidden",
    overlay: "absolute inset-0 bg-gradient-to-br from-white via-white to-gray-50/50 rounded-3xl",
    content: "relative z-10"
  },

  /**
   * Form Elements
   */
  form: {
    input: {
      base: "w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all",
      error: "border-red-300 focus:border-red-500 focus:ring-red-500/20"
    },
    button: {
      primary: "w-full py-3 px-4 rounded-xl font-semibold text-white transition-all duration-200 shadow-lg hover:shadow-xl",
      secondary: "w-full py-3 px-4 rounded-xl font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all",
      loading: "opacity-70 cursor-not-allowed"
    }
  },

  /**
   * Layout Configuration
   */
  layout: {
    container: "min-h-screen flex items-center justify-center p-4 relative overflow-hidden",
    header: "text-center mb-8",
    footer: "text-center mt-6 pt-6 border-t border-gray-200"
  },

  /**
   * Branding Elements
   */
  branding: {
    logo: "h-12 w-auto",
    title: "text-4xl font-bold mb-3",
    subtitle: "text-gray-600 mb-6",
    poweredBy: "text-xs text-gray-600"
  }
} as const;

/**
 * Helper function to get background style
 */
export function getAuthBackgroundStyle(primaryColor?: string) {
  return {
    background: primaryColor 
      ? authPageStyles.background.gradient.custom(primaryColor)
      : authPageStyles.background.gradient.primary
  };
}

/**
 * Helper function to get card classes
 */
export function getAuthCardClasses() {
  return {
    container: authPageStyles.card.container,
    main: authPageStyles.card.main,
    overlay: authPageStyles.card.overlay,
    content: authPageStyles.card.content
  };
}

/**
 * Helper function to get form input classes
 */
export function getAuthInputClasses(hasError = false) {
  const base = authPageStyles.form.input.base;
  const error = hasError ? authPageStyles.form.input.error : '';
  return `${base} ${error}`.trim();
}

/**
 * Helper function to get button classes
 */
export function getAuthButtonClasses(variant: 'primary' | 'secondary' = 'primary', isLoading = false) {
  const base = authPageStyles.form.button[variant];
  const loading = isLoading ? authPageStyles.form.button.loading : '';
  return `${base} ${loading}`.trim();
}
