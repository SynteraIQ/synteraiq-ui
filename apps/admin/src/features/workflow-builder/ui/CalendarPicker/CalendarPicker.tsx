'use client';

import { useState } from 'react';
import Calendar from 'react-calendar';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import { cn } from '@synteraiq/design-system/utils/cn';

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

interface CalendarPickerProps {
  value?: Date | string;
  onChange: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
}

/**
 * CalendarPicker - A date picker component using react-calendar
 * 
 * Features:
 * - Opens a calendar popup when clicked
 * - Displays selected date in readable format
 * - Styled with Tailwind to match design system
 */
export function CalendarPicker({
  value,
  onChange,
  placeholder = 'Select date',
  disabled = false,
}: CalendarPickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Parse value to Date if it's a string
  const dateValue = value
    ? typeof value === 'string'
      ? new Date(value)
      : value
    : undefined;

  const handleSelect = (selectedValue: Value) => {
    // Handle single date selection (not range)
    if (selectedValue && !Array.isArray(selectedValue)) {
      onChange(selectedValue);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative">
      {/* Date input trigger */}
      <Button
        type="button"
        variant="outline"
        className={cn(
          'w-full justify-start text-left font-normal h-9 text-sm',
          !dateValue && 'text-muted-foreground'
        )}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
      >
        <CalendarIcon className="mr-2 h-4 w-4" />
        {dateValue ? format(dateValue, 'PPP') : <span>{placeholder}</span>}
      </Button>

      {/* Calendar popup */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Calendar panel */}
          <div className="absolute top-full left-0 mt-2 z-50 rounded-lg border border-border bg-card p-3 shadow-lg">
            <style jsx global>{`
              .react-calendar {
                width: 100%;
                max-width: 100%;
                background: transparent;
                border: none;
                font-family: inherit;
              }
              
              .react-calendar__navigation {
                display: flex;
                height: 36px;
                margin-bottom: 0.5rem;
              }
              
              .react-calendar__navigation button {
                min-width: 36px;
                background: transparent;
                border: none;
                padding: 0.5rem;
                font-size: 0.875rem;
                font-weight: 500;
                color: hsl(var(--foreground));
                cursor: pointer;
                border-radius: 0.375rem;
                transition: all 0.2s;
              }
              
              .react-calendar__navigation button:enabled:hover,
              .react-calendar__navigation button:enabled:focus {
                background-color: hsl(var(--accent));
              }
              
              .react-calendar__navigation button:disabled {
                opacity: 0.5;
                cursor: not-allowed;
              }
              
              .react-calendar__month-view__weekdays {
                text-align: center;
                font-size: 0.75rem;
                font-weight: normal;
                color: hsl(var(--muted-foreground));
                margin-bottom: 0.25rem;
              }
              
              .react-calendar__month-view__weekdays__weekday {
                padding: 0.5rem;
              }
              
              .react-calendar__month-view__weekdays__weekday abbr {
                text-decoration: none;
              }
              
              .react-calendar__month-view__days {
                display: grid !important;
                grid-template-columns: repeat(7, 1fr);
                gap: 2px;
              }
              
              .react-calendar__tile {
                max-width: 100%;
                aspect-ratio: 1;
                background: transparent;
                border: none;
                font-size: 0.875rem;
                color: hsl(var(--foreground));
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 0.375rem;
                transition: all 0.2s;
                padding: 0.5rem;
              }
              
              .react-calendar__tile:enabled:hover,
              .react-calendar__tile:enabled:focus {
                background-color: hsl(var(--accent));
              }
              
              .react-calendar__tile--now {
                background-color: hsl(var(--accent));
                font-weight: 500;
              }
              
              .react-calendar__tile--active {
                background-color: hsl(var(--primary)) !important;
                color: hsl(var(--primary-foreground)) !important;
                font-weight: 500;
              }
              
              .react-calendar__tile--active:enabled:hover,
              .react-calendar__tile--active:enabled:focus {
                background-color: hsl(var(--primary)) !important;
              }
              
              .react-calendar__month-view__days__day--neighboringMonth {
                color: hsl(var(--muted-foreground));
                opacity: 0.5;
              }
              
              .react-calendar__tile:disabled {
                opacity: 0.5;
                cursor: not-allowed;
              }
              
              .react-calendar__year-view .react-calendar__tile,
              .react-calendar__decade-view .react-calendar__tile,
              .react-calendar__century-view .react-calendar__tile {
                padding: 1rem;
              }
            `}</style>
            <Calendar
              onChange={handleSelect}
              value={dateValue || null}
            />
          </div>
        </>
      )}
    </div>
  );
}
