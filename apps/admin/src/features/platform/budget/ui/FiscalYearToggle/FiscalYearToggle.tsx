'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { Calendar } from 'lucide-react';

interface FiscalYearOption {
  /** Numeric fiscal year (ending year, e.g., 2026 for FY 2025-26) */
  value: number;
  /** Display label (e.g., "FY 2025-26") */
  label: string;
  /** Whether this is the current fiscal year */
  isCurrent?: boolean;
}

interface FiscalYearToggleProps {
  fiscalYear: string;
  onFiscalYearChange: (fiscalYear: string) => void;
  /** Fiscal year options from backend metadata */
  fiscalYears?: number[];
  /** Current fiscal year from backend metadata */
  currentFiscalYear?: number;
  className?: string;
}

/**
 * Converts numeric fiscal year to display format
 * @param fy - Fiscal year ending year (e.g., 2026)
 * @returns Display string (e.g., "FY 2025-26")
 */
const formatFiscalYear = (fy: number): string => {
  return `FY ${fy - 1}-${String(fy).slice(-2)}`;
};

/**
 * Converts numeric fiscal year to value format
 * @param fy - Fiscal year ending year (e.g., 2026)
 * @returns Value string (e.g., "2025-2026")
 */
const toFiscalYearValue = (fy: number): string => {
  return `${fy - 1}-${fy}`;
};

export function FiscalYearToggle({
  fiscalYear,
  onFiscalYearChange,
  fiscalYears = [],
  currentFiscalYear,
  className = ''
}: FiscalYearToggleProps) {
  // Build options from backend metadata
  const fiscalYearOptions: FiscalYearOption[] = fiscalYears.map(fy => ({
    value: fy,
    label: formatFiscalYear(fy),
    isCurrent: fy === currentFiscalYear,
  }));

  // Sort descending (newest first)
  fiscalYearOptions.sort((a, b) => b.value - a.value);

  // Find current display label
  const currentOption = fiscalYearOptions.find(fy => toFiscalYearValue(fy.value) === fiscalYear);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Calendar className="h-4 w-4 text-muted-foreground" />
      <Select value={fiscalYear} onValueChange={onFiscalYearChange}>
        <SelectTrigger className="w-32 h-8 text-xs">
          <SelectValue>
            {currentOption?.label || `FY ${fiscalYear}`}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {fiscalYearOptions.map((fy) => (
            <SelectItem key={fy.value} value={toFiscalYearValue(fy.value)}>
              <div className="flex items-center gap-2">
                <span>{fy.label}</span>
                {fy.isCurrent && (
                  <span className="text-xs text-primary">(Current)</span>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}