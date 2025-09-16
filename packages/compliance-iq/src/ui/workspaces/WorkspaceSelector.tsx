import { Badge, Button, Checkbox, Label, Popover, PopoverContent, PopoverTrigger, ScrollArea, Separator, cn } from "@synteraiq/design-system";
import { Building2, Check, ChevronsUpDown, Plus, Users, X } from "lucide-react";
import { useState } from "react";
import type { Workspace } from "../../client/types";
import { WorkspaceForm, type WorkspaceFormData } from "./WorkspaceForm";

interface WorkspaceSelectorProps {
    workspaces?: Workspace[];
    value: string[]; // Support both single and multiple selection
    onChange: (value: string[]) => void;
    onCreateWorkspace?: (data: WorkspaceFormData) => void | Promise<void>;
    multiple?: boolean; // Flag to enable multi-select mode
    placeholder?: string;
    allowCreate?: boolean; // Allow creating new workspaces
    isCreating?: boolean; // Loading state for creation
}

export const WorkspaceSelector = ({
    workspaces = [],
    value,
    onChange,
    onCreateWorkspace,
    multiple = false,
    placeholder = "Select workspace(s)",
    allowCreate = false,
    isCreating = false
}: WorkspaceSelectorProps) => {
    const [open, setOpen] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);

    // Ensure workspaces is always an array
    const safeWorkspaces = workspaces || [];

    // Convert value to array for consistent handling
    const selectedValues = Array.isArray(value)
        ? value
        : [value];

    // Get selected workspace objects
    const selectedWorkspaces = safeWorkspaces.filter(w =>
        selectedValues.includes(String(w.id))
    );

    // Handle selection toggle
    const handleToggle = (workspaceId: string) => {
        if (multiple) {
            const newValues = selectedValues.includes(workspaceId)
                ? selectedValues.filter(v => v !== workspaceId)
                : [...selectedValues, workspaceId];
            onChange(newValues);
        } else {
            onChange([workspaceId]);
            setOpen(false);
        }
    };

    // Clear all selections (for multi-select)
    const handleClearAll = () => {
        onChange([]);
    };

    // Select all active workspaces (for multi-select)
    const handleSelectAll = () => {
        const activeWorkspaceIds = safeWorkspaces
            .filter(w => w.is_active)
            .map(w => String(w.id));
        onChange(activeWorkspaceIds);
    };

    // Handle workspace creation
    const handleCreateWorkspace = async (data: WorkspaceFormData) => {
        if (onCreateWorkspace) {
            await onCreateWorkspace(data);
            setShowCreateForm(false);
        }
    };

    return (
        <div>
            <Label htmlFor="workspace" className="text-xs flex items-center mb-1.5">
                <Building2 className="h-3 w-3 mr-1" />
                Workspace{multiple ? 's' : ''} *
            </Label>

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        id="workspace"
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className={cn(
                            "w-full justify-between h-fit min-h-[38px] px-3 py-2",
                            "hover:bg-accent/50 transition-colors",
                            open && "ring-2 ring-primary/20"
                        )}
                    >
                        <div className="flex flex-1 flex-wrap gap-1.5 items-center">
                            {selectedWorkspaces.length === 0 ? (
                                <span className="text-muted-foreground text-sm font-normal">{placeholder}</span>
                            ) : multiple ? (
                                // Multi-select: show badges with improved styling
                                selectedWorkspaces.map(workspace => (
                                    <Badge
                                        key={workspace.id}
                                        variant="secondary"
                                        className="text-xs px-2 py-0.5 pr-1 bg-primary/10 hover:bg-primary/15 transition-colors"
                                    >
                                        <span className="mr-1">{workspace.name}</span>
                                        <span
                                            role="button"
                                            tabIndex={0}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleToggle(String(workspace.id));
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.stopPropagation();
                                                    e.preventDefault();
                                                    handleToggle(String(workspace.id));
                                                }
                                            }}
                                            className="ml-0.5 p-0.5 hover:bg-destructive/20 rounded-sm transition-colors cursor-pointer inline-flex items-center justify-center"
                                        >
                                            <X className="h-2.5 w-2.5" />
                                        </span>
                                    </Badge>
                                ))
                            ) : (
                                // Single select: show selected name with icon
                                <div className="flex items-center gap-2">
                                    <Building2 className="h-3.5 w-3.5 text-primary" />
                                    <span className="text-sm font-medium">{selectedWorkspaces[0]?.name}</span>
                                </div>
                            )}
                        </div>
                        <ChevronsUpDown className={cn(
                            "ml-2 h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                            open && "rotate-180"
                        )} />
                    </Button>
                </PopoverTrigger>

                <PopoverContent className="w-full min-w-[340px] p-0 shadow-lg border-border/50" align="start">
                    {multiple && safeWorkspaces.length > 0 && !showCreateForm && (
                        <>
                            <div className="flex items-center justify-between p-3 bg-muted/30">
                                <div className="flex items-center gap-2">
                                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                                    <span className="text-xs font-medium text-foreground">
                                        {selectedValues.length} of {safeWorkspaces.length} selected
                                    </span>
                                </div>
                                <div className="flex gap-1">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleSelectAll}
                                        className="h-7 text-xs hover:bg-primary/10 hover:text-primary font-medium"
                                    >
                                        Select All
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleClearAll}
                                        className="h-7 text-xs hover:bg-destructive/10 hover:text-destructive font-medium"
                                    >
                                        Clear
                                    </Button>
                                </div>
                            </div>
                            <Separator className="bg-border/50" />
                        </>
                    )}

                    {!showCreateForm ? (
                        <div>

                            <div className="p-2 overflow-y-auto" style={{ maxHeight: '20vh' }}>
                                {safeWorkspaces.length === 0 ? (
                                    <div className="px-2 py-8 text-center">
                                        <Building2 className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                                        <p className="text-xs text-muted-foreground font-medium mb-3">
                                            No workspaces available
                                        </p>
                                        {allowCreate && onCreateWorkspace && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => setShowCreateForm(true)}
                                                className="h-7 text-xs"
                                            >
                                                <Plus className="h-3 w-3 mr-1" />
                                                Create First Workspace
                                            </Button>
                                        )}
                                    </div>
                                ) : (
                                    safeWorkspaces.map((workspace) => {
                                        const isSelected = selectedValues.includes(String(workspace.id));
                                        const isDisabled = !workspace.is_active;

                                        return (
                                            <div
                                                key={workspace.id}
                                                className={cn(
                                                    "flex items-start space-x-3 rounded-md px-3 py-2.5 mb-1",
                                                    "transition-all cursor-pointer",
                                                    !isDisabled && "hover:bg-accent/50",
                                                    isSelected && !isDisabled && "bg-primary/5",
                                                    isDisabled && "opacity-40 cursor-not-allowed"
                                                )}
                                                onClick={() => !isDisabled && handleToggle(String(workspace.id))}
                                            >
                                                {multiple ? (
                                                    <Checkbox
                                                        checked={isSelected}
                                                        disabled={isDisabled}
                                                        className="mt-0.5 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                                        onClick={(e) => e.stopPropagation()}
                                                        onCheckedChange={() => handleToggle(String(workspace.id))}
                                                    />
                                                ) : (
                                                    <div className="mt-0.5 w-4 h-4 flex items-center justify-center">
                                                        {isSelected && (
                                                            <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                                                                <Check className="h-2.5 w-2.5 text-primary-foreground" />
                                                            </div>
                                                        )}
                                                        {!isSelected && (
                                                            <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30" />
                                                        )}
                                                    </div>
                                                )}

                                                <div className="flex-1 space-y-1.5">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="font-semibold text-sm text-foreground">
                                                            {workspace.name}
                                                        </span>
                                                        {workspace.is_default && (
                                                            <Badge
                                                                variant="secondary"
                                                                className="text-[10px] px-1.5 py-0 h-4 bg-primary/10 text-primary border-0"
                                                            >
                                                                Default
                                                            </Badge>
                                                        )}
                                                        {!workspace.is_active && (
                                                            <Badge
                                                                variant="destructive"
                                                                className="text-[10px] px-1.5 py-0 h-4"
                                                            >
                                                                Inactive
                                                            </Badge>
                                                        )}
                                                    </div>

                                                    {workspace.description && (
                                                        <p className="text-xs text-muted-foreground leading-relaxed">
                                                            {workspace.description}
                                                        </p>
                                                    )}

                                                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                                        <Users className="h-3 w-3" />
                                                        <span className="font-medium">{workspace.member_count} members</span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}

                            </div>

                            {/* Add New Workspace Button */}
                            {allowCreate && onCreateWorkspace && safeWorkspaces.length > 0 && (
                                <>
                                    <Separator className="bg-border/50" />
                                    <div className="p-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setShowCreateForm(true)}
                                            className="w-full h-8 justify-start text-xs hover:bg-primary/10 hover:text-primary"
                                        >
                                            <Plus className="h-3.5 w-3.5 mr-2" />
                                            Add New Workspace
                                        </Button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        // Show the create form inline
                        <WorkspaceForm
                            compact
                            onSubmit={handleCreateWorkspace}
                            onCancel={() => setShowCreateForm(false)}
                            isLoading={isCreating}
                        />
                    )}
                </PopoverContent>
            </Popover>
        </div >
    );
};