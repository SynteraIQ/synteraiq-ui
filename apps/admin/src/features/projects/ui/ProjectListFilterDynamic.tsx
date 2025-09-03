import { AopProject } from "@/src/features/projects/model/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Input, Skeleton } from "@synteraiq/design-system";
import { Search, AlertCircle } from "lucide-react";
import { useProjectFilters } from "../hooks/useProjectFilters.hook";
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
        departmentFilter,
        setDepartmentFilter,
        departments: localDepartments, // Fallback to local extraction
    } = useProjectFilters(project, onFilterProjects);

    // Use API data if available, otherwise fall back to local extraction
    const departments = metadata?.departments || localDepartments;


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
                            <SelectItem value="all" className="text-xs">Departments</SelectItem>
                            {departments.filter((dept): dept is string => dept !== undefined).map((dept) => (
                                <SelectItem key={dept} value={dept} className="text-xs">
                                    {dept}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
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