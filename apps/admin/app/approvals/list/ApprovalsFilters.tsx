'use client';

import { Filter, Search } from 'lucide-react';
import { Select, SelectOption } from "@synteraiq/design-system";

interface ApprovalsFiltersProps {
  searchTerm: string;
  statusFilter: string;
  priorityFilter: string;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onPriorityFilterChange: (value: string) => void;
}

const statusOptions: SelectOption[] = [
  { value: 'all', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'in_review', label: 'In Review' }
];

const priorityOptions: SelectOption[] = [
  { value: 'all', label: 'All Priority' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
];

export function ApprovalsFilters({ 
  searchTerm, 
  statusFilter, 
  priorityFilter,
  onSearchChange, 
  onStatusFilterChange,
  onPriorityFilterChange
}: ApprovalsFiltersProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search approvals..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <Select
            options={statusOptions}
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onStatusFilterChange(e.target.value)}
            className="min-w-[120px]"
          />
        </div>
        <div className="flex items-center gap-2">
          <Select
            options={priorityOptions}
            value={priorityFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onPriorityFilterChange(e.target.value)}
            className="min-w-[120px]"
          />
        </div>
      </div>
    </div>
  );
}