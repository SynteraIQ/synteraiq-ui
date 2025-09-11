import { Approval } from "@/src/features/approvals/model/types";
import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Search } from "lucide-react";
import { useApprovalIQ } from "@/src/providers/ApprovalIQContext";

export const ApprovalsListFilterDynamic = ({
    approvals,
    searchQuery,
    onSearchChange
}: {
    approvals: Approval[];
    searchQuery?: string;
    onSearchChange?: (query: string) => void;
}) => {
    const { activeFilter, setActiveFilter } = useApprovalIQ();

    // Map filter values to display names
    const getFilterDisplayName = (filter: string | null) => {
        if (!filter) return 'all';
        if (filter === 'pending') return 'pending';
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
                        placeholder="Search approvals..."
                        value={searchQuery || ''}
                        onChange={(e) => onSearchChange?.(e.target.value)}
                        className="text-xs h-7 pl-7 pr-8"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => onSearchChange?.('')}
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
                        <SelectItem value="pending" className="text-xs">Pending</SelectItem>
                        <SelectItem value="approved" className="text-xs">Approved</SelectItem>
                        <SelectItem value="rejected" className="text-xs">Rejected</SelectItem>
                        <SelectItem value="on_hold" className="text-xs">On Hold</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
};