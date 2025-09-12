import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Search } from "lucide-react";
import { useState } from "react";
import { useProposalIQ } from "@/src/providers/ProposalIQContext";

interface ProposalListFilterProps {
  onSearchChange?: (query: string) => void;
}

export const ProposalListFilter = ({ 
  onSearchChange
}: ProposalListFilterProps) => {

    const [searchQuery, setSearchQuery] = useState('');
    const { activeFilter, setActiveFilter } = useProposalIQ();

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

    return (
        <div className="flex gap-2 justify-between items-center mb-3">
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
                    onValueChange={(value) => setActiveFilter(value === 'all' ? null : value)}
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
    )
};