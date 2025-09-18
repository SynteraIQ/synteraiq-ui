import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Checkbox, Description, Input, Label, Textarea, generateSlug, Badge } from "@synteraiq/design-system";
import { Building2, Edit2, FileText, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import type { Workspace } from "../../client/types";

// IQ Module options
export const IQ_MODULE_OPTIONS = [
    { value: 'capex', label: 'CapexIQ', icon: '💰', description: 'Capital expenditure management', available: true },
    { value: 'field', label: 'FieldIQ', icon: '🏗️', description: 'Field operations management', available: true }
];

// Zod schema for workspace form validation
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
    is_default: z.boolean(),
    domain: z.string().min(1, "Please select at least one IQ module")
});

// Export the inferred type from the schema
export type WorkspaceFormData = z.infer<typeof workspaceFormSchema>;

interface WorkspaceFormProps {
    onSubmit: (formData: WorkspaceFormData) => void;
    onCancel?: () => void;
    isLoading?: boolean;
    initialData?: Partial<WorkspaceFormData>;
    isEditMode?: boolean;
    submitText?: string;
    compact?: boolean;
}

export const WorkspaceForm = ({
    onSubmit,
    onCancel,
    isLoading = false,
    initialData,
    isEditMode = false,
    submitText = "Create Workspace",
    compact = false
}: WorkspaceFormProps) => {
    // State for IQ module selection
    const [selectedModules, setSelectedModules] = useState<string[]>(initialData?.domain?.split(',').filter(Boolean) || []);

    const {
        control,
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
            is_default: false,
            domain: "",
            ...initialData
        }
    });

    // Auto-generate slug from name
    const watchName = watch("name");
    useEffect(() => {
        if (!isEditMode && watchName) {
            const generatedSlug = generateSlug(watchName);
            setValue('slug', generatedSlug, { shouldValidate: true });
        }
    }, [watchName, setValue, isEditMode]);

    // Initialize domain value on mount
    useEffect(() => {
        if (selectedModules.length > 0) {
            setValue('domain', selectedModules.join(','), { shouldValidate: true });
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Toggle IQ module selection
    const toggleIQModule = (moduleValue: string) => {
        setSelectedModules(prev => {
            const newModules = prev.includes(moduleValue)
                ? prev.filter(m => m !== moduleValue)
                : [...prev, moduleValue];

            // Update form value
            setValue('domain', newModules.join(','), { shouldValidate: true });
            return newModules;
        });
    };

    const onSubmitForm = (data: WorkspaceFormData) => {
        onSubmit(data);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        handleSubmit(onSubmitForm)(e);
    };

    return (
        <div className="flex justify-center py-6">
            <div className="w-full max-w-2xl px-6">
                <form onSubmit={handleFormSubmit} className="space-y-4">
                    {/* Hidden fields */}
                    <input type="hidden" {...register("domain")} />
                    <input type="hidden" {...register("slug")} />

                    {/* Name Field */}
                    <div>
                        <Label htmlFor="name" className="text-sm flex items-center mb-2">
                            <Building2 className="h-3.5 w-3.5 mr-1.5" />
                            Workspace Name <span className="text-destructive ml-1">*</span>
                        </Label>
                        <Input
                            id="name"
                            type="text"
                            {...register("name")}
                            placeholder="e.g., Finance Team"
                            className={`h-10 ${errors.name ? "border-destructive" : ""}`}
                        />
                        {errors.name && (
                            <Description error className="mt-1">{errors.name.message}</Description>
                        )}
                    </div>

                    {/* Description Field */}
                    <div>
                        <Label htmlFor="description" className="text-sm flex items-center mb-2">
                            <FileText className="h-3.5 w-3.5 mr-1.5" />
                            Description
                        </Label>
                        <Textarea
                            id="description"
                            {...register("description")}
                            placeholder="Brief description of the workspace"
                            rows={3}
                            className={`resize-none ${errors.description ? "border-destructive" : ""}`}
                        />
                        {errors.description && (
                            <Description error className="mt-1">{errors.description.message}</Description>
                        )}
                    </div>

                    {/* IQ Module Selection */}
                    <div>
                        <Label className="text-sm mb-2 block">
                            IQ Modules <span className="text-destructive ml-1">*</span>
                            <span className="text-xs text-muted-foreground font-normal ml-2">Select one or more</span>
                        </Label>
                        <div className="grid grid-cols-2 gap-3">
                            {IQ_MODULE_OPTIONS.map((option) => (
                                <div
                                    key={option.value}
                                    onClick={() => option.available && toggleIQModule(option.value)}
                                    className={`
                                        p-4 rounded-lg border-2 transition-all relative cursor-pointer
                                        ${!option.available
                                            ? 'border-border/50 bg-muted/30 cursor-not-allowed opacity-60'
                                            : selectedModules.includes(option.value)
                                                ? 'border-primary bg-primary/5 shadow-sm'
                                                : 'border-border hover:border-primary/50 hover:bg-accent/50'
                                        }
                                    `}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">{option.icon}</span>
                                        <div className="flex-1">
                                            <div className="font-medium text-sm flex items-center gap-2">
                                                {option.label}
                                                {!option.available && (
                                                    <Badge variant="secondary" className="text-xs px-1.5 py-0">
                                                        Coming Soon
                                                    </Badge>
                                                )}
                                                {option.available && selectedModules.includes(option.value) && (
                                                    <Badge className="text-xs px-1.5 py-0">
                                                        Selected
                                                    </Badge>
                                                )}
                                            </div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                {option.description}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {errors.domain && (
                            <Description error className="mt-2">{errors.domain.message}</Description>
                        )}
                    </div>

                    {/* Is Default Checkbox */}
                    <div className="pt-2">
                        <Controller
                            name="is_default"
                            control={control}
                            render={({ field }) => (
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_default_full"
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                    <Label
                                        htmlFor="is_default_full"
                                        className="text-sm cursor-pointer select-none"
                                    >
                                        Set as default workspace
                                    </Label>
                                </div>
                            )}
                        />
                        <Description className="mt-1 ml-6">
                            Default workspaces are automatically assigned to new users
                        </Description>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-3 pt-4">
                        {onCancel && (
                            <Button
                                type="button"
                                size="default"
                                variant="outline"
                                onClick={onCancel}
                                disabled={isLoading}
                            >
                                Cancel
                            </Button>
                        )}
                        <Button
                            type="submit"
                            size="default"
                            variant="default"
                            disabled={isLoading || !isValid}
                        >
                            {isEditMode ? <Edit2 className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                            {isLoading ? "Loading..." : submitText}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};