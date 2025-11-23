'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { Calendar } from 'lucide-react';
import { getFiscalYearOptions } from '../../utils/budget-utils';

interface FiscalYearToggleProps {
  fiscalYear: string;
  onFiscalYearChange: (fiscalYear: string) => void;
  className?: string;
}

export function FiscalYearToggle({ 
  fiscalYear, 
  onFiscalYearChange, 
  className = '' 
}: FiscalYearToggleProps) {
  const fiscalYearOptions = getFiscalYearOptions();
  const currentOption = fiscalYearOptions.find(fy => fy.id === fiscalYear);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Calendar className="h-4 w-4 text-muted-foreground" />
      <Select value={fiscalYear} onValueChange={onFiscalYearChange}>
        <SelectTrigger className="w-32 h-8 text-xs">
          <SelectValue>
            {currentOption?.name || `FY ${fiscalYear}`}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {fiscalYearOptions.map((fy) => (
            <SelectItem key={fy.id} value={fy.id}>
              <div className="flex items-center gap-2">
                <span>{fy.name}</span>
                {fy.is_current && (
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