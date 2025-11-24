'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    Button,
    Input,
    Label,
    Textarea,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';

interface CreateWorkflowDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

const WORKFLOW_TYPES = [
    { value: 'capex_approval', label: 'CapEx Approval' },
    { value: 'po_approval', label: 'Purchase Order Approval' },
    { value: 'work_order', label: 'Work Order' },
    { value: 'custom', label: 'Custom Workflow' },
];

export function CreateWorkflowDialog({ isOpen, onClose }: CreateWorkflowDialogProps) {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [workflowType, setWorkflowType] = useState('custom');
    const [errors, setErrors] = useState<{ name?: string }>({});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        const newErrors: { name?: string } = {};
        if (!name.trim()) {
            newErrors.name = 'Workflow name is required';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        // For now, navigate to builder without saving to database
        // TODO: Backend needs to support draft mode or builder mode that allows saving incomplete workflows

        // Store workflow metadata in session storage for builder to use
        const workflowData = {
            name: name.trim(),
            description: description.trim(),
            workflow_type: workflowType,
            is_new: true,
        };

        sessionStorage.setItem('new-workflow-data', JSON.stringify(workflowData));

        // Navigate to builder in "new" mode
        router.push(`/${slug}/workflows/new/builder`);

        // Reset form and close
        setName('');
        setDescription('');
        setWorkflowType('custom');
        setErrors({});
        onClose();
    };

    const handleClose = () => {
        // Reset form on close
        setName('');
        setDescription('');
        setWorkflowType('custom');
        setErrors({});
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Create New Workflow</DialogTitle>
                        <DialogDescription>
                            Start with an empty canvas and build your workflow step by step.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        {/* Workflow Name */}
                        <div className="space-y-2">
                            <Label htmlFor="workflow-name">
                                Workflow Name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="workflow-name"
                                placeholder="e.g., CapEx Approval Workflow"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className={errors.name ? 'border-destructive' : ''}
                            />
                            {errors.name && (
                                <p className="text-sm text-destructive">{errors.name}</p>
                            )}
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <Label htmlFor="workflow-description">Description</Label>
                            <Textarea
                                id="workflow-description"
                                placeholder="Describe the purpose of this workflow..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                            />
                        </div>

                        {/* Workflow Type */}
                        <div className="space-y-2">
                            <Label htmlFor="workflow-type">Workflow Type</Label>
                            <Select value={workflowType} onValueChange={setWorkflowType}>
                                <SelectTrigger id="workflow-type">
                                    <SelectValue placeholder="Select workflow type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {WORKFLOW_TYPES.map((type) => (
                                        <SelectItem key={type.value} value={type.value}>
                                            {type.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                        >
                            Cancel
                        </Button>
                        <Button type="submit">
                            Start Building
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
