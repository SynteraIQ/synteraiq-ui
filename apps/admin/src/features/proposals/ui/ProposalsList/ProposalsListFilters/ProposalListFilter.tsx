import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Search } from "lucide-react";
import { useState } from "react";

interface ProposalListFilterProps {
  onSearchChange?: (query: string) => void;
  onStatusChange?: (status: string) => void;
  onTimeRangeChange?: (range: string) => void;
}

export const ProposalListFilter = ({ 
  onSearchChange, 
  onStatusChange, 
  onTimeRangeChange 
}: ProposalListFilterProps) => {

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [timeRangeFilter, setTimeRangeFilter] = useState('last30');

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        onSearchChange?.(value);
    };

    const handleStatusChange = (value: string) => {
        setStatusFilter(value);
        onStatusChange?.(value);
    };

    const handleTimeRangeChange = (value: string) => {
        setTimeRangeFilter(value);
        onTimeRangeChange?.(value);
    };

    return (
        <div className="flex gap-2 justify-between items-center mb-3">
            <div className="w-full">
                <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search proposals..."
                        value={searchQuery}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        className="text-xs h-7 pl-7 pr-8"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => handleSearchChange('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>
            <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={handleStatusChange}>
                    <SelectTrigger className="text-xs h-7 w-[110px]">
                        <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all" className="text-xs">Status</SelectItem>
                        <SelectItem value="draft" className="text-xs">Draft</SelectItem>
                        <SelectItem value="pending" className="text-xs">Pending</SelectItem>
                        <SelectItem value="submitted" className="text-xs">Submitted</SelectItem>
                        <SelectItem value="approved" className="text-xs">Approved</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={timeRangeFilter} onValueChange={handleTimeRangeChange}>
                    <SelectTrigger className="text-xs h-7 w-[120px]">
                        <SelectValue placeholder="Last 30 days" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="last30" className="text-xs">Last 30 days</SelectItem>
                        <SelectItem value="last7" className="text-xs">Last 7 days</SelectItem>
                        <SelectItem value="quarter" className="text-xs">Last quarter</SelectItem>
                        <SelectItem value="all" className="text-xs">All time</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    )
};