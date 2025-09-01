import { Button } from "../shadcn/button";
import { LayoutGrid, List } from "lucide-react";
import { cn } from "..";

export type ViewMode = 'table' | 'card';

interface ViewSwitcherProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  className?: string;
}

export function ViewSwitcher({ currentView, onViewChange, className }: ViewSwitcherProps) {
  return (
    <div className={cn("flex items-center gap-1 border rounded-lg p-1 bg-background", className)}>
      <Button
        variant={currentView === 'table' ? 'secondary' : 'ghost'}
        size="sm"
        onClick={() => onViewChange('table')}
        className="h-7 px-2 data-[state=active]:bg-secondary"
        title="Table view"
      >
        <List className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant={currentView === 'card' ? 'secondary' : 'ghost'}
        size="sm"
        onClick={() => onViewChange('card')}
        className="h-7 px-2 data-[state=active]:bg-secondary"
        title="Card view"
      >
        <LayoutGrid className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}