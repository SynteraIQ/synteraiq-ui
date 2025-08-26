'use client';

import { Button, Select, Input, Badge } from "@synteraiq/design-system";
import { Search, Filter, Clock, IndianRupee, Users, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

interface GMRApprovalFiltersProps {
  onFilterChange: (filters: GMRFilterOptions) => void;
  statusCounts?: {
    all: number;
    pending: number;
    overdue: number;
    approved: number;
    rejected: number;
  };
}

export interface GMRFilterOptions {
  search: string;
  amountRange: string;
  approvalLevel: string;
  urgency: string;
  status: string;
  myApprovals: boolean;
}

export function GMRApprovalFilters({ 
  onFilterChange, 
  statusCounts = { all: 0, pending: 0, overdue: 0, approved: 0, rejected: 0 } 
}: GMRApprovalFiltersProps) {
  
  const [filters, setFilters] = useState<GMRFilterOptions>({
    search: '',
    amountRange: 'all',
    approvalLevel: 'all',
    urgency: 'all',
    status: 'all',
    myApprovals: false
  });

  const handleFilterChange = (key: keyof GMRFilterOptions, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const amountRanges = [
    { value: 'all', label: 'All Amounts' },
    { value: '0-5', label: '≤ 5L (GM Only)' },
    { value: '5-10', label: '5-10L (VP Level)' },
    { value: '10-15', label: '10-15L (EVP Level)' },
    { value: '15-20', label: '15-20L (Dy.CEO Level)' },
    { value: '20+', label: '&gt;20L (CEO Level)' }
  ];

  const approvalLevels = [
    { value: 'all', label: 'All Levels' },
    { value: 'GM', label: 'GM Approval' },
    { value: 'VP', label: 'VP Approval' },
    { value: 'EVP', label: 'EVP Approval' },
    { value: 'DCEO', label: 'Dy.CEO Approval' },
    { value: 'CEO', label: 'CEO Approval' }
  ];

  const urgencyLevels = [
    { value: 'all', label: 'All Priorities' },
    { value: 'overdue', label: 'Overdue', icon: '🔴' },
    { value: 'critical', label: 'Critical (<6h)', icon: '🟠' },
    { value: 'warning', label: 'Warning (<24h)', icon: '🟡' },
    { value: 'normal', label: 'Normal', icon: '🟢' }
  ];

  const statusOptions = [
    { value: 'all', label: `All (${statusCounts.all})` },
    { value: 'pending', label: `Pending (${statusCounts.pending})` },
    { value: 'overdue', label: `Overdue (${statusCounts.overdue})` },
    { value: 'approved', label: `Approved (${statusCounts.approved})` },
    { value: 'rejected', label: `Rejected (${statusCounts.rejected})` }
  ];

  return (
    <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
      {/* Quick Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant={filters.myApprovals ? "default" : "outline"}
          size="sm"
          onClick={() => handleFilterChange('myApprovals', !filters.myApprovals)}
          className="flex items-center gap-1"
        >
          <Users className="w-3 h-3" />
          My Approvals
        </Button>
        
        <Button
          variant={filters.urgency === 'overdue' ? "destructive" : "outline"}
          size="sm"
          onClick={() => handleFilterChange('urgency', filters.urgency === 'overdue' ? 'all' : 'overdue')}
          className="flex items-center gap-1"
        >
          <AlertTriangle className="w-3 h-3" />
          Overdue Only
        </Button>
        
        <Button
          variant={filters.status === 'pending' ? "default" : "outline"}
          size="sm"
          onClick={() => handleFilterChange('status', filters.status === 'pending' ? 'all' : 'pending')}
          className="flex items-center gap-1"
        >
          <Clock className="w-3 h-3" />
          Pending Only
        </Button>
      </div>

      {/* Main Filters */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search proposals..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Amount Range */}
        <Select
          value={filters.amountRange}
          onValueChange={(value) => handleFilterChange('amountRange', value)}
        >
          <option value="">Amount Range</option>
          {amountRanges.map(range => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </Select>

        {/* Approval Level */}
        <Select
          value={filters.approvalLevel}
          onValueChange={(value) => handleFilterChange('approvalLevel', value)}
        >
          <option value="">Approval Level</option>
          {approvalLevels.map(level => (
            <option key={level.value} value={level.value}>
              {level.label}
            </option>
          ))}
        </Select>

        {/* Urgency */}
        <Select
          value={filters.urgency}
          onValueChange={(value) => handleFilterChange('urgency', value)}
        >
          <option value="">Urgency</option>
          {urgencyLevels.map(level => (
            <option key={level.value} value={level.value}>
              {level.icon} {level.label}
            </option>
          ))}
        </Select>

        {/* Status */}
        <Select
          value={filters.status}
          onValueChange={(value) => handleFilterChange('status', value)}
        >
          <option value="">Status</option>
          {statusOptions.map(status => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </Select>
      </div>

      {/* Active Filters Display */}
      <div className="flex items-center gap-2 flex-wrap">
        {filters.myApprovals && (
          <Badge variant="secondary" className="flex items-center gap-1">
            My Approvals
            <button onClick={() => handleFilterChange('myApprovals', false)}>×</button>
          </Badge>
        )}
        {filters.amountRange !== 'all' && (
          <Badge variant="secondary" className="flex items-center gap-1">
            Amount: {amountRanges.find(r => r.value === filters.amountRange)?.label}
            <button onClick={() => handleFilterChange('amountRange', 'all')}>×</button>
          </Badge>
        )}
        {filters.approvalLevel !== 'all' && (
          <Badge variant="secondary" className="flex items-center gap-1">
            Level: {filters.approvalLevel}
            <button onClick={() => handleFilterChange('approvalLevel', 'all')}>×</button>
          </Badge>
        )}
        {filters.urgency !== 'all' && (
          <Badge variant="secondary" className="flex items-center gap-1">
            {urgencyLevels.find(u => u.value === filters.urgency)?.label}
            <button onClick={() => handleFilterChange('urgency', 'all')}>×</button>
          </Badge>
        )}
        
        {(filters.myApprovals || filters.amountRange !== 'all' || 
          filters.approvalLevel !== 'all' || filters.urgency !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const resetFilters = {
                search: '',
                amountRange: 'all',
                approvalLevel: 'all',
                urgency: 'all',
                status: 'all',
                myApprovals: false
              };
              setFilters(resetFilters);
              onFilterChange(resetFilters);
            }}
          >
            Clear All
          </Button>
        )}
      </div>
    </div>
  );
}