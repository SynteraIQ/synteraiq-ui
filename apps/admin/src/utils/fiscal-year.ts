/**
 * Fiscal Year Utilities
 * 
 * Helper functions for fiscal year calculations.
 * GMR follows April-March fiscal year.
 */

/**
 * Get current fiscal year based on current date.
 * 
 * Fiscal year runs from April 1 to March 31.
 * - Jan-Mar: Previous calendar year is FY
 * - Apr-Dec: Current calendar year is FY
 * 
 * Example:
 * - January 2025 → FY 2024
 * - April 2025 → FY 2025
 * 
 * @returns Current fiscal year
 */
export function getCurrentFiscalYear(): number {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-indexed (0=Jan, 3=Apr)
  
  // If Jan-Mar (months 0-2), use previous year as FY
  if (currentMonth < 3) {
    return currentYear - 1;
  }
  
  // If Apr-Dec (months 3-11), use current year as FY
  return currentYear;
}

/**
 * Get next fiscal year
 */
export function getNextFiscalYear(): number {
  return getCurrentFiscalYear() + 1;
}

/**
 * Get fiscal year options for dropdowns
 * 
 * @param yearsBack - How many past years to include
 * @param yearsForward - How many future years to include
 * @returns Array of fiscal year options
 */
export function getFiscalYearOptions(yearsBack: number = 2, yearsForward: number = 2) {
  const currentFY = getCurrentFiscalYear();
  const options = [];
  
  for (let i = -yearsBack; i <= yearsForward; i++) {
    const fy = currentFY + i;
    options.push({
      value: fy,
      label: `FY ${fy}-${(fy + 1).toString().slice(-2)}`
    });
  }
  
  return options;
}

