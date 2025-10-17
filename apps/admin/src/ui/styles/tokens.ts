export const tokens = {
  layout: {
    container: 'max-w-7xl mx-auto',
    pagePadding: 'px-4',
    pageGap: 'space-y-3',
    titleWrap: 'text-center mb-2',
    sectionGap: 'space-y-4',
  },
  text: {
    h1: 'text-xl font-semibold text-foreground tracking-tight',
    h2: 'text-lg font-semibold text-foreground',
    h3: 'text-base font-medium text-foreground',
    subtitle: 'text-xs text-muted-foreground',
    labelSm: 'text-sm font-medium',
    labelBase: 'text-sm',
    helperXs: 'text-xs text-muted-foreground',
    helper: 'text-sm text-muted-foreground',
  },
  button: {
    sm: 'h-8 px-3 text-xs font-medium',
    base: 'h-9 px-4 text-sm font-medium',
  },
  grid: {
    cards: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3',
    compact: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5',
  },
  card: {
    base: 'p-4 transition-all duration-200 rounded-lg border shadow-sm',
    hoverable: 'hover:shadow-md cursor-pointer hover:border-primary/50',
    disabled: 'opacity-60 cursor-not-allowed border-muted',
    interactive: 'hover:shadow-lg hover:scale-[1.01] cursor-pointer',
  },
  alert: {
    info: 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900',
    success: 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900',
    warning: 'bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-900',
    error: 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900',
  },
};


