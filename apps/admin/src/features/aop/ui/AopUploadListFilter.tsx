import { AopUploadHistory } from "@/src/features/aop/model/types";
import { Input } from "@synteraiq/design-system";
import { Search } from "lucide-react";
import { useAopUploadFilters } from "../hooks/useAopUploadFilters";

interface AopUploadListFilterProps {
  uploads: AopUploadHistory[];
  onFilterUploads: (filteredUploads: AopUploadHistory[]) => void;
  // View mode props temporarily disabled
  // viewMode?: 'table' | 'card';
  // onViewModeChange?: (mode: 'table' | 'card') => void;
}

export const AopUploadListFilter = ({ 
  uploads, 
  onFilterUploads,
  // viewMode = 'table',
  // onViewModeChange 
}: AopUploadListFilterProps) => {
  const {
    searchQuery,
    setSearchQuery,
    isSearching,
  } = useAopUploadFilters(uploads, onFilterUploads);

  return (
    <div className="mb-4">
      {/* Search bar with view switcher */}
      <div className="flex gap-2 items-center">
        <div className="flex-1">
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
              placeholder="Search uploads by filename or uploader..."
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
        
        {/* View mode switcher - temporarily hidden until card design is finalized */}
        {/* {onViewModeChange && (
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              onClick={() => onViewModeChange('table')}
              className="h-7 w-7 p-0"
              title="Table view"
            >
              <List className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'card' ? 'default' : 'ghost'}
              onClick={() => onViewModeChange('card')}
              className="h-7 w-7 p-0"
              title="Card view"
            >
              <LayoutGrid className="h-3 w-3" />
            </Button>
          </div>
        )} */}
      </div>
    </div>
  );
};