import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, getStatusStyle, Badge } from "@synteraiq/design-system";
import { Search, X } from "lucide-react";
import { useState } from "react";

interface ProposalListFilterProps {
  onSearchChange?: (query: string) => void;
  onFilterChange?: (filter: string | null) => void;
}

export const ProposalListFilter = ({ 
  onSearchChange,
  onFilterChange
}: ProposalListFilterProps) => {

    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<string | null>(null);

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        onSearchChange?.(value);
    };

    // Map filter values to display names
    const getFilterDisplayName = (filter: string | null) => {
        if (!filter) return 'all';
        if (filter === 'draft') return 'draft';
        if (filter === 'pending_approval') return 'pending';
        if (filter === 'approved') return 'approved';
        if (filter === 'rejected') return 'rejected';
        if (filter === 'on_hold') return 'on_hold';
        return 'all';
    };

    // Get human-readable filter label
    const getFilterLabel = (filter: string | null) => {
        if (!filter) return null;
        if (filter === 'draft') return 'Draft';
        if (filter === 'pending_approval') return 'Pending';
        if (filter === 'approved') return 'Approved';
        if (filter === 'rejected') return 'Rejected';
        if (filter === 'on_hold') return 'On Hold';
        return null;
    };

    const activeFilterLabel = getFilterLabel(activeFilter);
    const activeFilterStyle = activeFilter ? getStatusStyle(activeFilter) : null;

    return (
        <div className="space-y-2 mb-3">
        <div className="flex gap-2 justify-between items-center">
            <div className="flex-1">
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
                <Select 
                    value={getFilterDisplayName(activeFilter)} 
                    onValueChange={(value) => {
                        const filter = value === 'all' ? null : value;
                        setActiveFilter(filter);
                        onFilterChange?.(filter);
                    }}
                >
                    <SelectTrigger className="text-xs h-7 w-[110px]">
                        <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all" className="text-xs">All Status</SelectItem>
                        <SelectItem value="draft" className="text-xs">Draft</SelectItem>
                        <SelectItem value="pending" className="text-xs">Pending</SelectItem>
                        <SelectItem value="approved" className="text-xs">Approved</SelectItem>
                        <SelectItem value="rejected" className="text-xs">Rejected</SelectItem>
                        <SelectItem value="on_hold" className="text-xs">On Hold</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>

        {/* Active Filter Chips */}
        {(activeFilterLabel || searchQuery) && (
            <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-muted-foreground">Active filters:</span>
                
                {activeFilterLabel && activeFilterStyle && (
                    <Badge 
                        className={`${activeFilterStyle.bg} ${activeFilterStyle.text} ${activeFilterStyle.border} flex items-center gap-1.5 px-2.5 py-1 cursor-pointer hover:opacity-80 transition-opacity`}
                        onClick={() => setActiveFilter(null)}
                    >
                        {activeFilterLabel}
                        <X className="h-3 w-3" />
                    </Badge>
                )}
                
                {searchQuery && (
                    <Badge 
                        variant="secondary"
                        className="flex items-center gap-1.5 px-2.5 py-1 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => handleSearchChange('')}
                    >
                        Search: "{searchQuery}"
                        <X className="h-3 w-3" />
                    </Badge>
                )}
            </div>
        )}
        </div>
    )
};