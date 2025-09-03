import { AopProject } from "@/src/features/projects/model/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Search } from "lucide-react";
import { useProjectFilters } from "../hooks/useProjectFilters.hook";

export const ProjectListFilter = ({ project, onFilterProjects }: { project: AopProject[]; selectedProjectId?: string; onFilterProjects: (filteredProjects: AopProject[]) => void }) => {

    const {
        searchQuery,
        setSearchQuery,
        statusFilter,
        setStatusFilter,
        departmentFilter,
        setDepartmentFilter,
        departments,
        isSearching,
    } = useProjectFilters(project, onFilterProjects);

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
                        placeholder="Search project..."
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
                        <SelectItem value="all" className="text-xs">Departments</SelectItem>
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
                        <SelectItem value="all" className="text-xs">Status</SelectItem>
                        <SelectItem value="addition" className="text-xs">ADDITION</SelectItem>
                        <SelectItem value="work in progress" className="text-xs">WORK IN PROGRESS</SelectItem>
                        <SelectItem value="provisional" className="text-xs">PROVISIONAL</SelectItem>
                        <SelectItem value="delayed" className="text-xs">DELAYED</SelectItem>
                        <SelectItem value="project for fy26" className="text-xs">PROJECT FOR FY26</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    )
};