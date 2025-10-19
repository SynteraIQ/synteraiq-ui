import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input, Label, Textarea, generateSlug, Alert, AlertDescription, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { AlertCircle } from "lucide-react";
import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";

// Zod schema for workspace form validation - minimal essentials only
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
    type: z
        .enum(["department", "business_unit", "other"])
});

// Export the inferred type from the schema
export type WorkspaceFormData = z.infer<typeof workspaceFormSchema>;

interface WorkspaceFormProps {
    onSubmit: (data: WorkspaceFormData) => void | Promise<void>;
    onCancel?: () => void;
    isLoading?: boolean;
    initialData?: Partial<WorkspaceFormData>;
    submitText?: string;
    compact?: boolean;
    formError?: string;
    defaultType?: "department" | "business_unit" | "other";
}

export const WorkspaceForm = ({
    onSubmit,
    onCancel,
    isLoading = false,
    initialData,
    submitText = "Create Workspace",
    compact = false,
    formError,
    defaultType = "department"
}: WorkspaceFormProps) => {
    const isEditMode = !!initialData;
    
    // Determine the type to use: initialData.type if valid, otherwise defaultType or business_unit
    const validTypes = ["department", "business_unit", "other"];
    const determineType = () => {
        if (initialData?.type && validTypes.includes(initialData.type)) {
            return initialData.type as "department" | "business_unit" | "other";
        }
        // If editing and type is missing/invalid, default to business_unit
        if (isEditMode) {
            return "business_unit";
        }
        // For new workspaces, use defaultType
        return defaultType;
    };

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        control,
        formState: { errors, isValid }
    } = useForm<WorkspaceFormData>({
        resolver: zodResolver(workspaceFormSchema),
        mode: "onChange",
        defaultValues: {
            name: initialData?.name || "",
            slug: initialData?.slug || "",
            description: initialData?.description || "",
            type: determineType()
        }
    });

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
            </div>

            {/* Description Field */}
            <div className={spacing}>
                <Label htmlFor="description" className={labelSize}>
                    Description
                </Label>
                <Textarea
                    id="description"
                    {...register("description")}
                    placeholder="Optional description"
                    className="min-h-[60px]"
                    disabled={isLoading}
                />
                {errors.description && (
                    <p className="text-sm text-destructive mt-1">{errors.description.message}</p>
                )}
            </div>

            {/* Type Field */}
            <div className={spacing}>
                <Label htmlFor="type" className={labelSize}>
                    Type <span className="text-destructive">*</span>
                </Label>
                <Controller
                    name="type"
                    control={control}
                    render={({ field }) => (
                        <Select
                            value={field.value}
                            onValueChange={field.onChange}
                            disabled={isLoading}
                        >
                            <SelectTrigger className={inputHeight}>
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="department">Department</SelectItem>
                                <SelectItem value="business_unit">Business Unit</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    )}
                />
                {errors.type && (
                    <p className="text-sm text-destructive mt-1">{errors.type.message}</p>
                )}
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 pt-2">
                {onCancel && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        disabled={isLoading}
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
