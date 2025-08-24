import { AopProject } from "@/src/features/projects/model/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Input, Skeleton } from "@synteraiq/design-system";
import { Search, AlertCircle } from "lucide-react";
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
        departments: localDepartments, // Fallback to local extraction
    } = useProjectFilters(project, onFilterProjects);

    // Use API data if available, otherwise fall back to local extraction
    const departments = metadata?.departments || localDepartments;
    const statuses = metadata?.statuses || [];

    return (
        <div className="flex gap-2 justify-between items-center mb-3">
            <div className="w-full">
                <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search projects..."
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
                            {departments.map((dept: string) => (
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
                                statuses.map((status: any) => (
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