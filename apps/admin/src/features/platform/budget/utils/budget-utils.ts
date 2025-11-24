import { FiscalYear } from '../model/types';

/**
 * Get the current fiscal year in YYYY-YYYY format
 */
export const getCurrentFiscalYear = (): string => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-based (0 = January)
  
  // Fiscal year starts from April (month index 3)
  if (currentMonth >= 3) { // April to March of next year
    return `${currentYear}-${currentYear + 1}`;
  } else { // January to March of current year (previous fiscal year)
    return `${currentYear - 1}-${currentYear}`;
  }
};

/**
 * Generate fiscal year options for dropdown
 */
export const getFiscalYearOptions = (): FiscalYear[] => {
  const currentFY = getCurrentFiscalYear();
  const [currentStart] = currentFY.split('-').map(Number);
  
  const fiscalYears: FiscalYear[] = [];
  
  // Generate 3 years back and 2 years forward
  for (let i = -3; i <= 2; i++) {
    const startYear = currentStart + i;
    const endYear = startYear + 1;
    const fyName = `${startYear}-${endYear}`;
    
    fiscalYears.push({
      id: fyName,
      name: `FY ${fyName}`,
      start_date: `${startYear}-04-01`,
      end_date: `${endYear}-03-31`,
      is_current: fyName === currentFY,
    });
  }
  
  return fiscalYears.sort((a, b) => b.id.localeCompare(a.id)); // Sort descending (newest first)
};

/**
 * Check if a fiscal year is current
 */
export const isCurrentFiscalYear = (fiscalYear: string): boolean => {
  return fiscalYear === getCurrentFiscalYear();
};