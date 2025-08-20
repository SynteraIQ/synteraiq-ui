export const colors = {
    pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    on_hold: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    approved: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
};

export const urgencyColors = {
    critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    medium: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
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
