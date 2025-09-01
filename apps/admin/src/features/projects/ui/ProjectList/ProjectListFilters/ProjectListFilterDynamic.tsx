import { AopProject } from "@/src/features/projects/model/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Button } from "@synteraiq/design-system";
import { Input, Skeleton } from "@synteraiq/design-system";
import { Search, AlertCircle, X } from "lucide-react";
import { useProjectFilters } from "./use-projects-filters";
import { useFetchAOPProjectMetadata } from "@/src/features/projects/api/useFetchAOPProjectMetadata";

export const ProjectListFilterDynamic = ({
    project,
    onFilterProjects
}: {
    project: AopProject[];
    selectedProjectId?: string;
    onFilterProjects: (filteredProjects: AopProject[]) => void
}) => {

    // Fetch metadata from API
    const {
        data: metadata,
        isLoading: isLoadingMetadata,
        error: metadataError
    } = useFetchAOPProjectMetadata();

    const {
        searchQuery,
        setSearchQuery,
        statusFilter,
        setStatusFilter,
        departmentFilter,
        setDepartmentFilter,
        typeFilter,
        setTypeFilter,
        priorityFilter,
        setPriorityFilter,
        departments: localDepartments, // Fallback to local extraction
        clearFilters,
    } = useProjectFilters(project, onFilterProjects);

    // Use API data if available, otherwise fall back to local extraction
    const departments = metadata?.departments || localDepartments;
    const statuses = metadata?.statuses || [];
    const types = metadata?.types || [];
    const priorities = metadata?.priorities || [];

    // Check if any filters are active
    const hasActiveFilters = searchQuery ||
        statusFilter !== 'all' ||
        departmentFilter !== 'all' ||
        typeFilter !== 'all' ||
        priorityFilter !== 'all';

    return (
        <div className="flex gap-2 items-center mb-3">
            {/* Search - First position with auto-sizing */}
            <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                <Input
                    type="text"
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="text-xs h-7 pl-7 pr-7 w-full"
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

            {/* Filters - Following search */}
            <div className="flex gap-2 flex-shrink-0">
                {/* Department Filter */}
                {isLoadingMetadata ? (
                    <Skeleton className="h-7 w-[140px]" />
                ) : (
                    <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                        <SelectTrigger className="text-xs h-7 w-[140px]">
                            <SelectValue placeholder="Department" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="text-xs">All Departments</SelectItem>
                            {departments.filter((dept): dept is string => dept !== undefined).map((dept) => (
                                <SelectItem key={dept} value={dept} className="text-xs">
                                    {dept}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}

                {/* Status Filter */}
                {isLoadingMetadata ? (
                    <Skeleton className="h-7 w-[120px]" />
                ) : (
                    <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
                        <SelectTrigger className="text-xs h-7 w-[120px]">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            {statuses.length > 0 ? (
                                statuses.map((status: any) => (
                                    <SelectItem
                                        key={status.value}
                                        value={status.value}
                                        className="text-xs"
                                    >
                                        <div className="flex items-center justify-between w-full">
                                            <span>{status.label}</span>
                                            {status.value !== 'all' && status.count > 0 && (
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
                                    <SelectItem value="addition" className="text-xs">ADDITION</SelectItem>
                                    <SelectItem value="work in progress" className="text-xs">WORK IN PROGRESS</SelectItem>
                                    <SelectItem value="provisional" className="text-xs">PROVISIONAL</SelectItem>
                                    <SelectItem value="delayed" className="text-xs">DELAYED</SelectItem>
                                    <SelectItem value="project for fy26" className="text-xs">PROJECT FOR FY26</SelectItem>
                                </>
                            )}
                        </SelectContent>
                    </Select>
                )}

                {/* Type Filter */}
                {isLoadingMetadata ? (
                    <Skeleton className="h-7 w-[100px]" />
                ) : types.length > 0 && (
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="text-xs h-7 w-[100px]">
                            <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="text-xs">All Types</SelectItem>
                            {types.map((type: any) => (
                                <SelectItem
                                    key={type.value}
                                    value={type.value}
                                    className="text-xs"
                                >
                                    <div className="flex items-center justify-between w-full">
                                        <span>{type.label}</span>
                                        {type.value !== 'all' && type.count > 0 && (
                                            <span className="ml-2 text-muted-foreground">
                                                ({type.count})
                                            </span>
                                        )}
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}

                {/* Priority Filter */}
                {isLoadingMetadata ? (
                    <Skeleton className="h-7 w-[100px]" />
                ) : priorities.length > 0 && (
                    <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                        <SelectTrigger className="text-xs h-7 w-[100px]">
                            <SelectValue placeholder="Priority" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="text-xs">All Priorities</SelectItem>
                            {priorities.map((priority: any) => (
                                <SelectItem
                                    key={priority.value}
                                    value={priority.value}
                                    className="text-xs"
                                >
                                    <div className="flex items-center justify-between w-full">
                                        <span>{priority.label}</span>
                                        {priority.value !== 'all' && priority.count > 0 && (
                                            <span className="ml-2 text-muted-foreground">
                                                ({priority.count})
                                            </span>
                                        )}
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}

                {/* Clear Filters Button */}
                {hasActiveFilters && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={clearFilters}
                        className="h-7 px-2 text-xs"
                    >
                        <X className="h-3 w-3 mr-1" />
                        Clear
                    </Button>
                )}
            </div>

            {/* Error indicator */}
            {metadataError && (
                <div className="flex items-center gap-1 text-xs text-yellow-600 flex-shrink-0">
                    <AlertCircle className="h-3 w-3" />
                </div>
            )}
        </div>
    );
};