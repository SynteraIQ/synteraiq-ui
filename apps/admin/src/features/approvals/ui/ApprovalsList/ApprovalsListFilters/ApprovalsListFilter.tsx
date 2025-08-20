import { Approval } from "@/src/features/approvals/model/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Search } from "lucide-react";
import { useApprovalFilters } from "./use-approvals-filters";

export const ApprovalsListFilter = ({ approvals, onFilterApprovals }: { approvals: Approval[]; selectedApprovalId?: string; onFilterApprovals: (filteredApprovals: Approval[]) => void }) => {

    const {
        searchQuery,
        setSearchQuery,
        statusFilter,
        setStatusFilter,
        departmentFilter,
        setDepartmentFilter,
        timeRangeFilter,
        setTimeRangeFilter,
        departments,
    } = useApprovalFilters(approvals, onFilterApprovals);

    return (
        <div className="flex gap-2 justify-between items-center mb-3">
            <div className="w-full">

                <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search approvals..."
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

                <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
                    <SelectTrigger className="text-xs h-7 w-[110px]">
                        <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all" className="text-xs">All Status</SelectItem>
                        <SelectItem value="draft" className="text-xs">Draft</SelectItem>
                        <SelectItem value="pending" className="text-xs">Pending</SelectItem>
                        <SelectItem value="submitted" className="text-xs">Submitted</SelectItem>
                        <SelectItem value="approved" className="text-xs">Approved</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={timeRangeFilter} onValueChange={(value) => setTimeRangeFilter(value as any)}>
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