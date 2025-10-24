'use client';

/**
 * Linear-Style Dialog Template
 * 
 * This is a template for creating dialogs that follow Linear's design system.
 * 
 * INSTRUCTIONS:
 * 1. Copy this file to your feature directory
 * 2. Rename to match your feature (e.g., CreateProposalDialog.tsx)
 * 3. Update the interface, props, and logic
 * 4. Keep the structural elements (spacing, typography, etc.) unchanged
 * 5. Use React Query hooks for API calls (in src/features/FEATURE/api/)
 * 
 * READ: apps/admin/DIALOG_DESIGN_RULES.md for complete rules
 */

import { useState } from 'react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    Button,
    Input,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@synteraiq/design-system';
import { Icon } from 'lucide-react'; // Replace with appropriate icon

// ============================================================
// TYPES (Update these for your feature)
// ============================================================

interface ExampleDialogProps {
    isOpen: boolean;
    onClose: () => void;
    itemId?: string; // For edit mode
}

interface FormData {
    name: string;
    description: string;
    status: string;
}

// ============================================================
// COMPONENT
// ============================================================

export const ExampleDialog = ({ isOpen, onClose, itemId }: ExampleDialogProps) => {
    const queryClient = useQueryClient();
    const isEditMode = !!itemId;

    // ============================================================
    // STATE (Form fields)
    // ============================================================
    
    const [formName, setFormName] = useState('');
    const [formDescription, setFormDescription] = useState('');
    const [formStatus, setFormStatus] = useState('active');

    // ============================================================
    // API CALLS (Use React Query hooks from src/features/*/api/)
    // ❌ NEVER put fetch() calls directly here
    // ✅ Create hooks like useMutateCreateItem, useMutateUpdateItem
    // ============================================================

    // Example mutation (replace with your actual hook)
    const createMutation = useMutation({
        mutationFn: async (data: FormData) => {
            // This should be a hook from src/features/*/api/
            const response = await fetch('/api/items', {
                method: 'POST',
                body: JSON.stringify(data),
            });
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['items'] });
            toast.success(isEditMode ? 'Item updated' : 'Item created');
            onClose();
            resetForm();
        },
        onError: (error) => {
            toast.error(`Failed to ${isEditMode ? 'update' : 'create'} item`);
        },
    });

    // ============================================================
    // HANDLERS
    // ============================================================

    const resetForm = () => {
        setFormName('');
        setFormDescription('');
        setFormStatus('active');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        await createMutation.mutateAsync({
            name: formName,
            description: formDescription,
            status: formStatus,
        });
    };

    const handleClose = () => {
        if (!createMutation.isPending) {
            resetForm();
            onClose();
        }
    };

    // ============================================================
    // RENDER
    // Choose ONE of the dialog sizes below based on your needs:
    // - sm:max-w-[400px] → Simple (1-3 fields)
    // - sm:max-w-[500px] → Standard (4-6 fields)  
    // - sm:max-w-[600px] → Complex (sections, many fields)
    // - sm:max-w-[800px] → Extra large (tables, multi-step)
    // ============================================================

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            {/* ⚠️ REQUIRED: Use ONE of the approved size classes */}
            <DialogContent className="sm:max-w-[500px]">
                
                {/* ⚠️ REQUIRED: pb-4 border-b for header */}
                <DialogHeader className="pb-4 border-b">
                    {/* ⚠️ REQUIRED: text-base font-semibold for title */}
                    <DialogTitle className="text-base font-semibold flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {isEditMode ? 'Edit Item' : 'Create Item'}
                    </DialogTitle>
                    <DialogDescription>
                        Brief description of what this dialog does
                    </DialogDescription>
                </DialogHeader>

                {/* ⚠️ REQUIRED: space-y-4 pt-4 for content spacing */}
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    
                    {/* ⚠️ REQUIRED FIELD PATTERN: space-y-1.5 wrapper */}
                    <div className="space-y-1.5">
                        {/* ⚠️ REQUIRED: Label styling */}
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Name
                        </label>
                        {/* ⚠️ REQUIRED: Input h-9 text-sm */}
                        <Input
                            value={formName}
                            onChange={(e) => setFormName(e.target.value)}
                            placeholder="Enter name..."
                            required
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Description
                        </label>
                        <Input
                            value={formDescription}
                            onChange={(e) => setFormDescription(e.target.value)}
                            placeholder="Enter description..."
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Status
                        </label>
                        {/* ⚠️ REQUIRED: Select h-9 text-sm */}
                        <Select value={formStatus} onValueChange={setFormStatus}>
                            <SelectTrigger className="h-9 text-sm">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* ⚠️ REQUIRED: pt-4 border-t for footer */}
                    <DialogFooter className="pt-4 border-t">
                        {/* ⚠️ REQUIRED: Buttons h-9 text-sm */}
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={createMutation.isPending}
                            className="h-9 text-sm"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={createMutation.isPending}
                            className="h-9 text-sm"
                        >
                            {createMutation.isPending
                                ? (isEditMode ? 'Updating...' : 'Creating...')
                                : (isEditMode ? 'Update' : 'Create')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

/**
 * ============================================================
 * CHECKLIST BEFORE COMMITTING
 * ============================================================
 * 
 * Structure:
 * [ ] Dialog size uses approved class (400px, 500px, 600px, or 800px)
 * [ ] Header has `pb-4 border-b`
 * [ ] Content has `space-y-4 pt-4`
 * [ ] Footer has `pt-4 border-t`
 * 
 * Typography:
 * [ ] Title is `text-base font-semibold`
 * [ ] Description is default size
 * [ ] Labels are `text-xs font-medium text-muted-foreground uppercase tracking-wide`
 * 
 * Components:
 * [ ] All inputs are `h-9 text-sm`
 * [ ] All buttons are `h-9 text-sm`
 * [ ] All selects are `h-9 text-sm`
 * [ ] Field wrappers have `space-y-1.5`
 * 
 * Data & API:
 * [ ] Uses React Query hooks (not direct fetch calls)
 * [ ] Hooks are in src/features/*/api/ directory
 * [ ] Toast notifications for success/error
 * [ ] Query invalidation on success
 * [ ] Loading states handled
 * 
 * ============================================================
 */
