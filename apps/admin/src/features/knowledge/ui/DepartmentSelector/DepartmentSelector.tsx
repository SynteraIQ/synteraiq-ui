'use client';

import React from 'react';
import { Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { Building } from 'lucide-react';

export interface Department {
  id: string;
  name: string;
  description?: string;
}

interface DepartmentSelectorProps {
  departments: Department[];
  selectedDepartmentId?: string;
  onSelect: (departmentId: string | undefined) => void;
  onRemove: () => void;
  isLoading?: boolean;
  className?: string;
  label?: string;
  placeholder?: string;
}

/**
 * Compact department selector component
 * Uses design-system Select component for a clean, inline appearance
 * Only renders if departments are available
 */
export function DepartmentSelector({
  departments,
  selectedDepartmentId,
  onSelect,
  onRemove,
  isLoading = false,
  className = '',
  label = 'Department (optional)',
  placeholder = 'Select department...'
}: DepartmentSelectorProps) {
  // Don't render if no departments available
  if (departments.length === 0 && !isLoading) {
    return null;
  }

  const handleValueChange = (value: string) => {
    if (value === 'none') {
      onRemove();
      onSelect(undefined);
    } else {
      onSelect(value);
    }
  };

  return (
    <div className={className}>
      <Label htmlFor="department-selector" className="text-xs flex items-center gap-1.5 mb-1.5">
        <Building className="h-3.5 w-3.5 text-primary" />
        {label}
      </Label>

      <Select
        value={selectedDepartmentId || 'none'}
        onValueChange={handleValueChange}
        disabled={isLoading}
      >
        <SelectTrigger id="department-selector" className="h-10 w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>

        <SelectContent>
          {/* None option to clear selection */}
          <SelectItem value="none" className="text-muted-foreground">
            No department
          </SelectItem>

          {/* Department options */}
          {departments.map((department) => (
            <SelectItem key={department.id} value={department.id}>
              <div className="flex flex-col">
                <span className="font-medium">{department.name}</span>
                {department.description && (
                  <span className="text-xs text-muted-foreground line-clamp-1">
                    {department.description}
                  </span>
                )}
              </div>
            </SelectItem>
          ))}

          {/* Loading state */}
          {isLoading && departments.length === 0 && (
            <SelectItem value="loading" disabled className="text-muted-foreground">
              Loading departments...
            </SelectItem>
          )}
        </SelectContent>
      </Select>
    </div>
  );
}
