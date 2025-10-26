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
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useMutateSubmitWorkflow } from '@/src/features/workflow-builder/api/use-workflow-api';
import { toast } from 'sonner';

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

    // Mutation for creating workflow in database
    const submitMutation = useMutateSubmitWorkflow();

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

        // Create minimal valid workflow (Start + End + 1 edge)
        // Backend requires at least 2 nodes and 1 edge for validation
        const minimalTemplate = {
            nodes: [
                {
                    id: 'start-1',
                    type: 'start',
                    position: { x: 400, y: 100 },
                    data: {
                        nodeType: 'start',
                        label: 'Start',
                    },
                },
                {
                    id: 'end-1',
                    type: 'end',
                    position: { x: 400, y: 300 },
                    data: {
                        nodeType: 'end',
                        label: 'End',
                    },
                },
            ],
            edges: [
                {
                    id: 'start-1-end-1',
                    source: 'start-1',
                    target: 'end-1',
                    type: 'buttonEdge',
                    sourceHandle: 'start-source',
                    targetHandle: 'end-target',
                },
            ],
        };

        // Create workflow in database first
        submitMutation.mutate(
            {
                name: name.trim(),
                description: description.trim(),
                workflow_type: workflowType,
                react_flow: {
                    nodes: minimalTemplate.nodes,
                    edges: minimalTemplate.edges,
                },
            },
            {
                onSuccess: (response) => {
                    toast.success('Workflow created successfully!');

                    // Navigate to builder with workflow ID
                    router.push(`/${slug}/workflows/${response.id}/builder`);

                    // Reset form and close
                    setName('');
                    setDescription('');
                    setWorkflowType('custom');
                    setErrors({});
                    onClose();
                },
                onError: (error) => {
                    toast.error(`Failed to create workflow: ${error.message}`);
                },
            }
        );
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
                            disabled={submitMutation.isPending}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={submitMutation.isPending}
                        >
                            {submitMutation.isPending ? 'Creating...' : 'Create Workflow'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
