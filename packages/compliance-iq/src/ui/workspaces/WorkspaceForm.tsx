import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Checkbox, Description, Input, Label, Textarea } from "@synteraiq/design-system";
import { Building2, FileText, Hash, Plus } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import type { Workspace } from "../../client/types";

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
    is_default: z.boolean()
});

// Export the inferred type from the schema
export type WorkspaceFormData = z.infer<typeof workspaceFormSchema>;

interface WorkspaceFormProps {
    onSubmit: (formData: WorkspaceFormData) => void;
    onCancel?: () => void;
    isLoading?: boolean;
    initialData?: Partial<WorkspaceFormData>;
    isEditMode?: boolean;
    compact?: boolean; // For inline display within selector
}

export const WorkspaceForm = ({
    onSubmit,
    onCancel,
    isLoading = false,
    initialData,
    isEditMode = false,
    compact = false
}: WorkspaceFormProps) => {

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
            ...initialData
        }
    });

    // Auto-generate slug from name
    const watchName = watch("name");
    useEffect(() => {
        if (!isEditMode && watchName && !initialData?.slug) {
            const generatedSlug = watchName
                .toLowerCase()
                .replace(/[^a-z0-9\s-]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
                .substring(0, 50);
            setValue('slug', generatedSlug, { shouldValidate: true });
        }
    }, [watchName, setValue, isEditMode, initialData?.slug]);

    const onSubmitForm = (data: WorkspaceFormData) => {
        onSubmit(data);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        handleSubmit(onSubmitForm)(e);
    };

    if (compact) {
        // Compact inline form for dropdown integration
        return (
            <div className="p-3 border-t bg-muted/10">
                <form onSubmit={handleFormSubmit} className="space-y-3">
                    <div className="flex items-center gap-2 mb-2">
                        <Building2 className="h-3.5 w-3.5 text-primary" />
                        <span className="text-xs font-semibold">Create New Workspace</span>
                    </div>

                    {/* Name Field */}
                    <div>
                        <Input
                            {...register("name")}
                            placeholder="Workspace name"
                            className={`h-8 text-xs ${errors.name ? "border-destructive" : ""}`}
                        />
                        {errors.name && (
                            <Description error className="mt-1">{errors.name.message}</Description>
                        )}
                    </div>

                    {/* Slug Field */}
                    <div>
                        <Input
                            {...register("slug")}
                            placeholder="workspace-slug"
                            className={`h-8 text-xs ${errors.slug ? "border-destructive" : ""}`}
                        />
                        {errors.slug && (
                            <Description error className="mt-1">{errors.slug.message}</Description>
                        )}
                    </div>

                    {/* Description Field */}
                    <div>
                        <Textarea
                            {...register("description")}
                            placeholder="Brief description (optional)"
                            className={`min-h-[60px] text-xs resize-none ${errors.description ? "border-destructive" : ""}`}
                        />
                        {errors.description && (
                            <Description error className="mt-1">{errors.description.message}</Description>
                        )}
                    </div>

                    {/* Is Default Checkbox */}
                    <div>
                        <Controller
                            name="is_default"
                            control={control}
                            render={({ field }) => (
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_default"
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                        className="h-3.5 w-3.5"
                                    />
                                    <Label
                                        htmlFor="is_default"
                                        className="text-xs cursor-pointer select-none"
                                    >
                                        Set as default workspace
                                    </Label>
                                </div>
                            )}
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 pt-1">
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={onCancel}
                            className="h-7 text-xs"
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            variant="default"
                            className="h-7 text-xs"
                            disabled={isLoading || !isValid}
                        >
                            <Plus className="h-3 w-3 mr-1" />
                            {isLoading ? "Creating..." : "Create Workspace"}
                        </Button>
                    </div>
                </form>
            </div>
        );
    }

    // Full form layout (for standalone use)
    return (
        <div className="p-6">
            <h3 className="text-sm font-semibold mb-4">
                {isEditMode ? "Edit Workspace" : "Create New Workspace"}
            </h3>
            <form onSubmit={handleFormSubmit} className="space-y-4">
                {/* Name Field */}
                <div>
                    <Label htmlFor="name" className="text-xs flex items-center mb-1.5">
                        <Building2 className="h-3 w-3 mr-1" />
                        Workspace Name *
                    </Label>
                    <Input
                        id="name"
                        type="text"
                        {...register("name")}
                        placeholder="e.g., Engineering"
                        className={`h-9 ${errors.name ? "border-destructive" : ""}`}
                    />
                    {errors.name && (
                        <Description error>{errors.name.message}</Description>
                    )}
                </div>

                {/* Slug Field */}
                <div>
                    <Label htmlFor="slug" className="text-xs flex items-center mb-1.5">
                        <Hash className="h-3 w-3 mr-1" />
                        Slug (URL identifier) *
                    </Label>
                    <Input
                        id="slug"
                        type="text"
                        {...register("slug")}
                        placeholder="e.g., engineering"
                        className={`h-9 ${errors.slug ? "border-destructive" : ""}`}
                    />
                    {errors.slug && (
                        <Description error>{errors.slug.message}</Description>
                    )}
                    <Description className="mt-1">
                        Used in URLs and must be unique. Only lowercase letters, numbers, and hyphens allowed.
                    </Description>
                </div>

                {/* Description Field */}
                <div>
                    <Label htmlFor="description" className="text-xs flex items-center mb-1.5">
                        <FileText className="h-3 w-3 mr-1" />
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
                        <Description error>{errors.description.message}</Description>
                    )}
                </div>

                {/* Is Default Checkbox */}
                <div>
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
                                    className="text-xs cursor-pointer select-none"
                                >
                                    Set as default workspace
                                </Label>
                            </div>
                        )}
                    />
                    <Description className="mt-1">
                        Default workspaces are automatically assigned to new users
                    </Description>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                    {onCancel && (
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={onCancel}
                            className="text-xs"
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                    )}
                    <Button
                        type="submit"
                        size="sm"
                        variant="default"
                        className="text-xs"
                        disabled={isLoading || !isValid}
                    >
                        <Plus className="h-3 w-3 mr-1" />
                        {isLoading ? "Saving..." : isEditMode ? "Update Workspace" : "Create Workspace"}
                    </Button>
                </div>
            </form>
        </div>
    );
};