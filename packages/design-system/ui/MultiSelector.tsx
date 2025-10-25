'use client';

import { Badge, Button, Checkbox, Label, Popover, PopoverContent, PopoverTrigger, ScrollArea, Separator, cn } from "@synteraiq/design-system";
import { Check, ChevronsUpDown, Plus, X } from "lucide-react";
import { useState, ReactNode } from "react";

interface MultiSelectorOption {
    value: string;
    label: string;
    description?: string;
}

interface MultiSelectorProps {
    options: MultiSelectorOption[];
    value: string[];
    onChange: (value: string[]) => void;
    placeholder?: string;
    label?: string;
    icon?: React.ReactNode;
    required?: boolean;
    disabled?: boolean;
    allowCreate?: boolean;
    onCreateClick?: () => void;
    createLabel?: string;
    isCreating?: boolean;
    createForm?: ReactNode;
}

export const MultiSelector = ({
    options = [],
    value = [],
    onChange,
    placeholder = "Select items",
    label,
    icon,
    required = false,
    disabled = false,
    allowCreate = false,
    onCreateClick,
    createLabel = "Create New",
    isCreating = false,
    createForm
}: MultiSelectorProps) => {
    const [open, setOpen] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);

    // Get selected option objects
    const selectedOptions = options.filter(opt =>
        value.includes(opt.value)
    );

    // Handle selection toggle
    const handleToggle = (optionValue: string) => {
        const newValues = value.includes(optionValue)
            ? value.filter(v => v !== optionValue)
            : [...value, optionValue];
        onChange(newValues);
    };

    // Clear all selections
    const handleClearAll = () => {
        onChange([]);
    };

    // Select all options
    const handleSelectAll = () => {
        const allValues = options.map(opt => opt.value);
        onChange(allValues);
    };

    return (
        <div>
            {label && (
                <Label className="text-xs flex items-center mb-1.5">
                    {icon}
                    {label} {required && '*'}
                </Label>
            )}

            <Popover open={open} onOpenChange={setOpen} modal={false}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        disabled={disabled}
                        className={cn(
                            "w-full justify-between h-fit min-h-[38px] px-3 py-2",
                            "hover:bg-accent/50 transition-colors",
                            open && "ring-2 ring-primary/20"
                        )}
                    >
                        <div className="flex flex-1 flex-wrap gap-1.5 items-center">
                            {selectedOptions.length === 0 ? (
                                <span className="text-muted-foreground text-sm font-normal">{placeholder}</span>
                            ) : (
                                selectedOptions.map(option => (
                                    <Badge
                                        key={option.value}
                                        variant="secondary"
                                        className="text-xs px-2 py-0.5 pr-1 bg-primary/10 hover:bg-primary/15 transition-colors"
                                    >
                                        <span className="mr-1">{option.label}</span>
                                        <span
                                            role="button"
                                            tabIndex={0}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleToggle(option.value);
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.stopPropagation();
                                                    e.preventDefault();
                                                    handleToggle(option.value);
                                                }
                                            }}
                                            className="ml-0.5 p-0.5 hover:bg-destructive/20 rounded-sm transition-colors cursor-pointer inline-flex items-center justify-center"
                                        >
                                            <X className="h-2.5 w-2.5" />
                                        </span>
                                    </Badge>
                                ))
                            )}
                        </div>
                        <ChevronsUpDown className={cn(
                            "ml-2 h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                            open && "rotate-180"
                        )} />
                    </Button>
                </PopoverTrigger>

                <PopoverContent 
                    className="w-full min-w-[340px] p-0 shadow-lg border-border/50" 
                    align="start"
                    onInteractOutside={(e) => {
                        // Don't close when clicking inside the popover
                        const target = e.target as HTMLElement;
                        if (target.closest('[role="combobox"]')) {
                            e.preventDefault();
                        }
                    }}
                >
                    {showCreateForm && createForm ? (
                        <div className="p-4">
                            {createForm}
                        </div>
                    ) : (
                        <>
                            {options.length > 0 && (
                                <>
                                    <div className="flex items-center justify-between p-3 bg-muted/30">
                                        <div className="flex items-center gap-2">
                                            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                                            <span className="text-xs text-muted-foreground font-medium">
                                                {selectedOptions.length} of {options.length} selected
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleSelectAll();
                                                }}
                                                className="h-7 px-2 text-xs hover:bg-primary/10"
                                            >
                                                Select All
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleClearAll();
                                                }}
                                                className="h-7 px-2 text-xs hover:bg-destructive/10"
                                            >
                                                Clear All
                                            </Button>
                                        </div>
                                    </div>

                                    <Separator />

                                    <ScrollArea className="h-[200px] px-1">
                                        <div className="space-y-1 p-2">
                                            {options.map((option) => {
                                                const isSelected = value.includes(option.value);
                                                return (
                                                    <div
                                                        key={option.value}
                                                        className={cn(
                                                            "flex items-center gap-2 rounded-md px-2 py-2 cursor-pointer transition-colors",
                                                            isSelected
                                                                ? "bg-primary/10 hover:bg-primary/15"
                                                                : "hover:bg-muted"
                                                        )}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleToggle(option.value);
                                                        }}
                                                    >
                                                        <Checkbox
                                                            checked={isSelected}
                                                            className="h-4 w-4 pointer-events-none"
                                                        />
                                                        <div className="flex-1 pointer-events-none">
                                                            <div className="text-sm font-medium">{option.label}</div>
                                                            {option.description && (
                                                                <div className="text-xs text-muted-foreground">
                                                                    {option.description}
                                                                </div>
                                                            )}
                                                        </div>
                                                        {isSelected && (
                                                            <Check className="h-4 w-4 text-primary pointer-events-none" />
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </ScrollArea>
                                </>
                            )}

                            {options.length === 0 && (
                                <div className="p-8 text-center">
                                    <p className="text-sm text-muted-foreground">No options available</p>
                                    {allowCreate && onCreateClick && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="mt-3"
                                            onClick={() => {
                                                setShowCreateForm(true);
                                                onCreateClick();
                                            }}
                                            disabled={isCreating}
                                        >
                                            <Plus className="h-3 w-3 mr-1" />
                                            {createLabel}
                                        </Button>
                                    )}
                                </div>
                            )}

                            {allowCreate && onCreateClick && options.length > 0 && (
                                <>
                                    <Separator />
                                    <div className="p-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="w-full justify-start h-8 px-2"
                                            onClick={() => {
                                                setShowCreateForm(true);
                                                onCreateClick();
                                            }}
                                            disabled={isCreating}
                                        >
                                            <Plus className="h-3 w-3 mr-2" />
                                            {createLabel}
                                        </Button>
                                    </div>
                                </>
                            )}
                        </>
                    )}
                </PopoverContent>
            </Popover>
        </div>
    );
};