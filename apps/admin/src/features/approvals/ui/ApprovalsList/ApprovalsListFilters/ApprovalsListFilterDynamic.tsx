import { Approval } from "@/src/features/approvals/model/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Input, Skeleton } from "@synteraiq/design-system";
import { Search, AlertCircle } from "lucide-react";
import { useApprovalFilters } from "./use-approvals-filters";
import { useFetchApprovalsMetadata } from "@/src/features/approvals/api/useFetchApprovalsMetadata";
// Import proper types
import type { StatusOption, TimeRangeOption } from "@/src/types/api/approvals";

export const ApprovalsListFilterDynamic = ({ 
    approvals, 
    onFilterApprovals 
}: { 
    approvals: Approval[]; 
    selectedApprovalId?: string; 
    onFilterApprovals: (filteredApprovals: Approval[]) => void 
}) => {

    // Fetch metadata from API
    const { 
        data: metadata, 
        isLoading: isLoadingMetadata, 
        error: metadataError 
    } = useFetchApprovalsMetadata();

    const {
        searchQuery,
        setSearchQuery,
        statusFilter,
        setStatusFilter,
        departmentFilter,
        setDepartmentFilter,
        timeRangeFilter,
        setTimeRangeFilter,
        departments: localDepartments, // Fallback to local extraction
    } = useApprovalFilters(approvals, onFilterApprovals);

    // Use API data if available, otherwise fall back to local extraction
    const departments = metadata?.departments || localDepartments;
    const statuses = metadata?.statuses || [];
    const timeRanges = metadata?.time_ranges || [];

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
                {/* Department Filter */}
                {isLoadingMetadata ? (
                    <Skeleton className="h-7 w-[140px]" />
                ) : (
                    <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                        <SelectTrigger className="text-xs h-7 w-[140px]">
                            <SelectValue placeholder="All Departments" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="text-xs">All Departments</SelectItem>
                            {departments.map(dept => (
                                <SelectItem key={dept} value={dept || ''} className="text-xs">
                                    {dept}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}

                {/* Status Filter */}
                {isLoadingMetadata ? (
                    <Skeleton className="h-7 w-[110px]" />
                ) : (
                    <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
                        <SelectTrigger className="text-xs h-7 w-[110px]">
                            <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent>
                            {statuses.length > 0 ? (
                                statuses.map(status => (
                                    <SelectItem 
                                        key={status.value} 
                                        value={status.value} 
                                        className="text-xs"
                                    >
                                        <div className="flex items-center justify-between w-full">
                                            <span>{status.label}</span>
                                            {status.count > 0 && (
                                                <span className="ml-2 text-muted-foreground">
                                                    ({status.count})
                                                </span>
                                            )}
                                        </div>
                                    </SelectItem>
                                ))
                            ) : (
                                // Fallback to hardcoded options if API doesn't return statuses
                                <>
                                    <SelectItem value="all" className="text-xs">All Status</SelectItem>
                                    <SelectItem value="draft" className="text-xs">Draft</SelectItem>
                                    <SelectItem value="pending" className="text-xs">Pending</SelectItem>
                                    <SelectItem value="submitted" className="text-xs">Submitted</SelectItem>
                                    <SelectItem value="approved" className="text-xs">Approved</SelectItem>
                                </>
                            )}
                        </SelectContent>
                    </Select>
                )}

                {/* Time Range Filter */}
                {isLoadingMetadata ? (
                    <Skeleton className="h-7 w-[120px]" />
                ) : (
                    <Select value={timeRangeFilter} onValueChange={(value) => setTimeRangeFilter(value as any)}>
                        <SelectTrigger className="text-xs h-7 w-[120px]">
                            <SelectValue placeholder="Time Range" />
                        </SelectTrigger>
                        <SelectContent>
                            {timeRanges.length > 0 ? (
                                timeRanges.map(range => (
                                    <SelectItem 
                                        key={range.value} 
                                        value={range.value} 
                                        className="text-xs"
                                    >
                                        {range.label}
                                    </SelectItem>
                                ))
                            ) : (
                                // Fallback to hardcoded options
                                <>
                                    <SelectItem value="last30" className="text-xs">Last 30 days</SelectItem>
                                    <SelectItem value="last7" className="text-xs">Last 7 days</SelectItem>
                                    <SelectItem value="quarter" className="text-xs">Last quarter</SelectItem>
                                    <SelectItem value="all" className="text-xs">All time</SelectItem>
                                </>
                            )}
                        </SelectContent>
                    </Select>
                )}
            </div>

            {/* Error indicator */}
            {metadataError && (
                <div className="flex items-center gap-1 text-xs text-yellow-600">
                    <AlertCircle className="h-3 w-3" />
                    <span>Using cached filters</span>
                </div>
            )}
        </div>
    );
};