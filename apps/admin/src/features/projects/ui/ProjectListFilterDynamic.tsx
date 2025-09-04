import { Input } from "@synteraiq/design-system";
import { Search } from "lucide-react";
import { useProjectIQ } from "@/src/providers/ProjectIQContext";

export const ProjectListFilterDynamic = () => {
    // Use search from context - backend handles all filtering including department
    const { searchQuery, setSearchQuery } = useProjectIQ();

    return (
        <div className="flex gap-2 items-center mb-3">
            {/* Search - handles all filtering including department search */}
            <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                <Input
                    type="text"
                    placeholder="Search by project name, number, department, category..."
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
        </div>
    );
};