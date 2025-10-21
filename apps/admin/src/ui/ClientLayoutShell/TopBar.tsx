'use client';
import { Button } from "@synteraiq/design-system";
import { Search, Plus } from 'lucide-react';

export function TopBar() {
  // Minimal top bar - all navigation moved to left nav



  return (
    <header className="flex items-center justify-between px-6 py-2.5 bg-background/95 backdrop-blur-sm border-b border-border/50">
        {/* Left: Search + Create - Minimal Linear-style */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 hover:bg-muted/30 transition-colors rounded-md"
            title="Search"
          >
            <Search className="w-3.5 h-3.5 opacity-70" />
          </Button>

          {/* Create */}
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 hover:bg-muted/30 transition-colors rounded-md"
            title="Create"
          >
            <Plus className="w-3.5 h-3.5 opacity-70" />
          </Button>
        </div>

        {/* Right: Empty - All navigation is in left nav */}
        <div className="flex items-center">
          {/* Workspace switcher and user menu are now in the left nav */}
        </div>
    </header>
  );
} 
