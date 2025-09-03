import { Proposal } from "../hooks/useProposalFilters.hook";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Search } from "lucide-react";
import { useProposalFilters } from "../hooks/useProposalFilters.hook";

export const ProposalListFilter = ({ 
  proposals, 
  onFilterProposals 
}: { 
  proposals: Proposal[]; 
  onFilterProposals: (filteredProposals: Proposal[]) => void 
}) => {

    const {
        searchQuery,
        setSearchQuery,
        departmentFilter,
        setDepartmentFilter,
        statusFilter,
        setStatusFilter,
        departments,
        isSearching,
    } = useProposalFilters(proposals, onFilterProposals);

    return (
        <div className="flex gap-2 justify-between items-center mb-3">
            <div className="w-full">
                <div className="relative">
                    {isSearching ? (
                        <div className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3">
                            <div className="h-3 w-3 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : (
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    )}
                    <Input
                        type="text"
                        placeholder="Search proposals..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="text-xs h-7 pl-7 pr-8"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>
            
            <div className="flex gap-2">
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                    <SelectTrigger className="text-xs h-7 w-[140px]">
                        <SelectValue placeholder="All Departments" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all" className="text-xs">All Departments</SelectItem>
                        {departments.map(dept => (
                            <SelectItem key={dept} value={dept || ''} className="text-xs">{dept}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="text-xs h-7 w-[110px]">
                        <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all" className="text-xs">All Status</SelectItem>
                        <SelectItem value="draft" className="text-xs">Draft</SelectItem>
                        <SelectItem value="pending" className="text-xs">Pending</SelectItem>
                        <SelectItem value="approved" className="text-xs">Approved</SelectItem>
                        <SelectItem value="rejected" className="text-xs">Rejected</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    )
};