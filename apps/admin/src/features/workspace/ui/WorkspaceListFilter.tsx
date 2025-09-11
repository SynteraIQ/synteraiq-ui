import { Input } from '@synteraiq/design-system';
import { Search, X } from 'lucide-react';
import { Button } from '@synteraiq/design-system';

interface WorkspaceListFilterProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    isSearching?: boolean;
}

export function WorkspaceListFilter({
    searchQuery,
    onSearchChange,
    isSearching = false
}: WorkspaceListFilterProps) {
    return (
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
            {/* Search Bar */}
            <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    type="text"
                    placeholder="Search workspaces by name or domain..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="pl-10 pr-10 h-9"
                />
                {searchQuery && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                        onClick={() => onSearchChange('')}
                    >
                        <X className="h-3 w-3" />
                    </Button>
                )}
                {isSearching && (
                    <div className="absolute right-10 top-1/2 transform -translate-y-1/2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    </div>
                )}
            </div>
        </div>
    );
}