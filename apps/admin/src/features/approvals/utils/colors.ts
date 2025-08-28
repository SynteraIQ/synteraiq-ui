export const colors = {
    pending: 'text-yellow-700 dark:text-yellow-400',
    on_hold: 'text-orange-700 dark:text-orange-400',
    approved: 'text-green-700 dark:text-green-400',
    rejected: 'text-red-700 dark:text-red-400'
};

export const urgencyColors = {
    critical: 'text-red-700 dark:30 dark:text-red-400',
    high: 'text-orange-700 dark:30 dark:text-orange-400',
    medium: 'text-blue-700 dark:30 dark:text-blue-400',
    low: 'text-green-700 dark:30 dark:text-green-400'
};

export const priorityColors: Record<string, string> = {
    high: 'bg-red-500 text-white hover:bg-red-600',
    medium: 'bg-amber-500 text-white hover:bg-amber-600',
    low: 'bg-emerald-500 text-white hover:bg-emerald-600'
};

export const getPendingDaysColor = (days?: number | null) => {
    if (!days) {
        return '';
    }

    if (days < 3) {
        return urgencyColors.low;
    } else if (days < 7) {
        return urgencyColors.medium;
    } else {
        return urgencyColors.high;
    }
};
