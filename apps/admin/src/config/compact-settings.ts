/**
 * Compact Mode Configuration
 * Centralized settings for responsive UI optimization
 */

export const COMPACT_SETTINGS = {
  // Breakpoints for automatic compact mode activation
  breakpoints: {
    compact: 1920,      // Enable compact below this width
    ultraCompact: 1366, // Even more compact for smaller laptops
  },
  
  // Component-specific settings
  components: {
    metricCard: {
      normal: {
        padding: 'p-4',
        titleSize: 'text-xs',
        valueSize: 'text-2xl',
        iconSize: 'h-5 w-5',
        iconPadding: 'p-2',
      },
      compact: {
        padding: 'p-2.5',
        titleSize: 'text-[10px]',
        valueSize: 'text-lg',
        iconSize: 'h-4 w-4',
        iconPadding: 'p-1.5',
      },
    },
    
    dataTable: {
      normal: {
        rowPadding: 'px-4 py-3',
        fontSize: 'text-sm',
        headerSize: 'text-xs',
      },
      compact: {
        rowPadding: 'px-2 py-1.5',
        fontSize: 'text-xs',
        headerSize: 'text-[10px]',
      },
    },
    
    sidebar: {
      normal: {
        width: 'w-80',
        padding: 'p-4',
        itemSpacing: 'space-y-4',
      },
      compact: {
        width: 'w-64',
        padding: 'p-3',
        itemSpacing: 'space-y-3',
      },
    },
    
    header: {
      normal: {
        height: 'h-16',
        padding: 'px-6',
        titleSize: 'text-lg',
      },
      compact: {
        height: 'h-12',
        padding: 'px-4',
        titleSize: 'text-base',
      },
    },
    
    card: {
      normal: {
        padding: 'p-6',
        spacing: 'space-y-4',
      },
      compact: {
        padding: 'p-3',
        spacing: 'space-y-2',
      },
    },
    
    button: {
      normal: {
        sm: 'px-3 py-2 text-xs',
        md: 'px-4 py-2.5 text-sm',
        lg: 'px-6 py-3 text-base',
      },
      compact: {
        sm: 'px-2 py-1 text-[10px]',
        md: 'px-3 py-1.5 text-xs',
        lg: 'px-4 py-2 text-sm',
      },
    },
    
    form: {
      normal: {
        inputPadding: 'px-3 py-2',
        inputSize: 'text-sm',
        labelSize: 'text-sm',
        spacing: 'space-y-4',
      },
      compact: {
        inputPadding: 'px-2 py-1.5',
        inputSize: 'text-xs',
        labelSize: 'text-xs',
        spacing: 'space-y-2',
      },
    },
  },
  
  // Grid and layout settings
  layout: {
    normal: {
      containerPadding: 'p-6',
      sectionSpacing: 'space-y-6',
      gridGap: 'gap-4',
    },
    compact: {
      containerPadding: 'p-3',
      sectionSpacing: 'space-y-3',
      gridGap: 'gap-2',
    },
  },
};

/**
 * Helper function to get component settings based on compact mode
 */
export function getComponentSettings(
  component: keyof typeof COMPACT_SETTINGS.components,
  isCompact: boolean
) {
  const settings = COMPACT_SETTINGS.components[component];
  return isCompact ? settings.compact : settings.normal;
}

/**
 * Helper function to get layout settings based on compact mode
 */
export function getLayoutSettings(isCompact: boolean) {
  return isCompact ? COMPACT_SETTINGS.layout.compact : COMPACT_SETTINGS.layout.normal;
}