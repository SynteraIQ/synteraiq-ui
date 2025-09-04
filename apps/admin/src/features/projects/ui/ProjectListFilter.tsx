import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Search } from "lucide-react";

interface ProjectListFilterProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    departmentFilter: string;
    onDepartmentChange: (department: string) => void;
    departments: string[];
    isSearching?: boolean;
}

export const ProjectListFilter = ({ 
    searchQuery,
    onSearchChange,
    departmentFilter,
    onDepartmentChange,
    departments,
    isSearching = false
}: ProjectListFilterProps) => {
    // TODO: Remove client-side filtering logic - backend should handle all search and filtering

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
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="text-xs h-7 pl-7 pr-8"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => onSearchChange('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                        >
                            ✕
                        </button>
                    )}
                </div>

            </div>
            <div className="flex gap-2">
                <Select value={departmentFilter} onValueChange={onDepartmentChange}>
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

            </div>
        </div>
    )
};