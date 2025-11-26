import { Input } from "@synteraiq/design-system";
import { Search, X } from "lucide-react";
import { useState } from "react";

interface ProposalListFilterProps {
  onSearchChange?: (query: string) => void;
}

export const ProposalListFilter = ({ 
  onSearchChange
}: ProposalListFilterProps) => {

    const [searchQuery, setSearchQuery] = useState('');

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        onSearchChange?.(value);
    };

    return (
        <div className="space-y-2 mb-3">
            <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                <Input
                    type="text"
                    placeholder="Search proposals..."
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="text-xs h-7 pl-7 pr-8"
                />
                {searchQuery && (
                    <button
                        onClick={() => handleSearchChange('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                    >
                        ✕
                    </button>
                )}
            </div>
        </div>
    )
};