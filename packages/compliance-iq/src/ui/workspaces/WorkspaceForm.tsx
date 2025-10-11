import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input, Label, Textarea, generateSlug, Alert, AlertDescription, Checkbox } from "@synteraiq/design-system";
import { AlertCircle, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Module option type
export interface ModuleOption {
    module_id: string;
    name: string;
    description?: string;
    icon: string;
    category: string;
}

// Zod schema for workspace form validation - simplified to essentials
export const workspaceFormSchema = z.object({
    name: z
        .string()
        .min(1, "Name is required")
        .min(2, "Name must be at least 2 characters")
        .max(50, "Name must be less than 50 characters"),
    slug: z
        .string()
        .min(1, "Slug is required")
        .min(2, "Slug must be at least 2 characters")
        .max(50, "Slug must be less than 50 characters")
        .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
    description: z
        .string()
        .max(200, "Description must be less than 200 characters")
        .optional(),
    module_ids: z
        .array(z.string())
        .optional()
});

// Export the inferred type from the schema
export type WorkspaceFormData = z.infer<typeof workspaceFormSchema>;

interface WorkspaceFormProps {
    onSubmit: (formData: WorkspaceFormData) => void;
    onCancel?: () => void;
    isLoading?: boolean;
    initialData?: Partial<WorkspaceFormData>;
    submitText?: string;
    compact?: boolean;
    formError?: string;
    availableModules?: ModuleOption[];
    showModuleSelection?: boolean;
}

export const WorkspaceForm = ({
    onSubmit,
    onCancel,
    isLoading = false,
    initialData,
    submitText = "Create Workspace",
    compact = false,
    formError,
    availableModules = [],
    showModuleSelection = false
}: WorkspaceFormProps) => {
    const isEditMode = !!initialData;
    
    // Module selection state - Default to KnowledgeIQ only
    const [selectedModules, setSelectedModules] = useState<string[]>(
        initialData?.module_ids || (availableModules.length > 0 ? ['knowledge'] : [])
    );

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors, isValid }
    } = useForm<WorkspaceFormData>({
        resolver: zodResolver(workspaceFormSchema),
        mode: "onChange",
        defaultValues: {
            name: "",
            slug: "",
            description: "",
            module_ids: selectedModules,
            ...initialData
        }
    });

    // Update form value when selectedModules changes
    useEffect(() => {
        setValue('module_ids', selectedModules);
    }, [selectedModules, setValue]);

    // Auto-generate slug from name (only for create mode)
    const watchName = watch("name");
    useEffect(() => {
        if (!isEditMode && watchName) {
            const generatedSlug = generateSlug(watchName);
            setValue('slug', generatedSlug, { shouldValidate: true });
        }
    }, [watchName, isEditMode, setValue]);

    const onSubmitForm = (data: WorkspaceFormData) => {
        onSubmit(data);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        handleSubmit(onSubmitForm)(e);
    };

    const spacing = compact ? 'space-y-2.5' : 'space-y-4';
    const inputHeight = compact ? 'h-9' : 'h-10';
    const labelSize = compact ? 'text-sm' : 'text-sm';

    return (
        <form onSubmit={handleFormSubmit} className={spacing}>
            {/* Form Error Alert */}
            {formError && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{formError}</AlertDescription>
                </Alert>
            )}

            {/* Name Field */}
            <div className={spacing}>
                <Label htmlFor="name" className={labelSize}>
                    Name <span className="text-destructive">*</span>
                </Label>
                <Input
                    id="name"
                    {...register("name")}
                    placeholder="e.g., Engineering, Marketing"
                    className={inputHeight}
                    disabled={isLoading}
                />
                {errors.name && (
                    <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
                )}
            </div>

            {/* Slug Field */}
            <div className={spacing}>
                <Label htmlFor="slug" className={labelSize}>
                    Slug <span className="text-destructive">*</span>
                </Label>
                <Input
                    id="slug"
                    {...register("slug")}
                    placeholder="auto-generated"
                    className={inputHeight}
                    disabled={isLoading || isEditMode}
                />
                {errors.slug && (
                    <p className="text-sm text-destructive mt-1">{errors.slug.message}</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                    {isEditMode ? 'Slug cannot be changed after creation' : 'Auto-generated from name, or customize'}
                </p>
            </div>

            {/* Description Field */}
            <div className={spacing}>
                <Label htmlFor="description" className={labelSize}>
                    Description
                </Label>
                <Textarea
                    id="description"
                    {...register("description")}
                    placeholder="Brief description of this workspace"
                    className="min-h-[80px]"
                    disabled={isLoading}
                />
                {errors.description && (
                    <p className="text-sm text-destructive mt-1">{errors.description.message}</p>
                )}
            </div>

            {/* Module Selection - Only for Enterprise Create Mode */}
            {showModuleSelection && !isEditMode && availableModules.length > 0 && (
                <div className={spacing}>
                    <Label className={labelSize}>
                        <Package className="inline h-3.5 w-3.5 mr-1" />
                        Select Modules
                    </Label>
                    <p className="text-xs text-muted-foreground mb-2">
                        Choose which products and automations to enable
                    </p>
                    
                    {/* Standard Products */}
                    {availableModules.filter(m => m.category !== 'custom').length > 0 && (
                        <div className="mb-3">
                            <div className="text-xs font-medium text-muted-foreground mb-2 px-1">
                                Standard Products
                            </div>
                            <div className="space-y-2 border rounded-md p-3 bg-accent/20">
                                {availableModules
                                    .filter(m => m.category !== 'custom')
                                    .map((module) => {
                                        const isSelected = selectedModules.includes(module.module_id);
                                        return (
                                            <div key={module.module_id} className="flex items-start gap-2">
                                                <Checkbox
                                                    id={`module-${module.module_id}`}
                                                    checked={isSelected}
                                                    onCheckedChange={(checked) => {
                                                        if (checked) {
                                                            setSelectedModules([...selectedModules, module.module_id]);
                                                        } else {
                                                            setSelectedModules(selectedModules.filter(id => id !== module.module_id));
                                                        }
                                                    }}
                                                    disabled={isLoading}
                                                />
                                                <div className="flex-1">
                                                    <label
                                                        htmlFor={`module-${module.module_id}`}
                                                        className="text-sm font-medium leading-none cursor-pointer"
                                                    >
                                                        {module.name}
                                                    </label>
                                                    {module.description && (
                                                        <p className="text-xs text-muted-foreground mt-0.5">
                                                            {module.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </div>
                    )}
                    
                    {/* Custom Modules */}
                    {availableModules.filter(m => m.category === 'custom').length > 0 && (
                        <div>
                            <div className="text-xs font-medium text-muted-foreground mb-2 px-1">
                                Custom Automations
                            </div>
                            <div className="space-y-2 border rounded-md p-3">
                                {availableModules
                                    .filter(m => m.category === 'custom')
                                    .map((module) => {
                                        const isSelected = selectedModules.includes(module.module_id);
                                        return (
                                            <div key={module.module_id} className="flex items-start gap-2">
                                                <Checkbox
                                                    id={`module-${module.module_id}`}
                                                    checked={isSelected}
                                                    onCheckedChange={(checked) => {
                                                        if (checked) {
                                                            setSelectedModules([...selectedModules, module.module_id]);
                                                        } else {
                                                            setSelectedModules(selectedModules.filter(id => id !== module.module_id));
                                                        }
                                                    }}
                                                    disabled={isLoading}
                                                />
                                                <div className="flex-1">
                                                    <label
                                                        htmlFor={`module-${module.module_id}`}
                                                        className="text-sm font-medium leading-none cursor-pointer"
                                                    >
                                                        {module.name}
                                                    </label>
                                                    {module.description && (
                                                        <p className="text-xs text-muted-foreground mt-0.5">
                                                            {module.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </div>
                    )}
                    
                    {selectedModules.length === 0 && (
                        <p className="text-xs text-destructive mt-2">
                            Select at least one module
                        </p>
                    )}
                </div>
            )}

            {/* Form Actions */}
            <div className="flex gap-3 pt-2">
                {onCancel && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        disabled={isLoading}
                        className="flex-1"
                    >
                        Cancel
                    </Button>
                )}
                <Button
                    type="submit"
                    disabled={isLoading || !isValid}
                    className="flex-1"
                >
                    {isLoading ? (
                        <>
                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                            {isEditMode ? 'Updating...' : 'Creating...'}
                        </>
                    ) : (
                        submitText
                    )}
                </Button>
            </div>
        </form>
    );
};
