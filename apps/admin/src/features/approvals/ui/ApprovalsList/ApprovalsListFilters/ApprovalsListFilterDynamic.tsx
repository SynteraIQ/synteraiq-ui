import { Approval } from "@/src/features/approvals/model/types";
import { Input } from "@synteraiq/design-system";
import { Search } from "lucide-react";

export const ApprovalsListFilterDynamic = ({
    approvals,
    searchQuery,
    onSearchChange
}: {
    approvals: Approval[];
    searchQuery?: string;
    onSearchChange?: (query: string) => void;
}) => {

    return (
        <div className="flex gap-2 justify-between items-center mb-3">
            <div className="w-full">
                <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search approvals..."
                        value={searchQuery || ''}
                        onChange={(e) => onSearchChange?.(e.target.value)}
                        className="text-xs h-7 pl-7 pr-8"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => onSearchChange?.('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};