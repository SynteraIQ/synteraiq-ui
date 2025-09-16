import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Card, Description, Input, Label, Textarea } from "@synteraiq/design-system";
import { Hash, Save, Tag, Type } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Zod schema for user role form validation
export const userRoleFormSchema = z.object({
    name: z
        .string()
        .min(1, "Role name is required")
        .min(2, "Role name must be at least 2 characters")
        .max(50, "Role name must be less than 50 characters"),
    slug: z
        .string()
        .min(1, "Slug is required")
        .min(2, "Slug must be at least 2 characters")
        .max(50, "Slug must be less than 50 characters")
        .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
    description: z
        .string()
        .min(1, "Description is required")
        .min(10, "Description must be at least 10 characters")
        .max(500, "Description must be less than 500 characters")
});

// Export the inferred type from the schema
export type UserRoleFormData = z.infer<typeof userRoleFormSchema>;

interface UserRoleFormProps {
    onSubmit: (formData: UserRoleFormData) => void;
    isLoading: boolean;
    backButton?: React.ReactNode;
    initialData?: UserRoleFormData;
    isEditMode?: boolean;
}

export const UserRoleForm = ({
    onSubmit,
    isLoading,
    backButton,
    initialData,
    isEditMode
}: UserRoleFormProps) => {

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
        watch,
        setValue
    } = useForm<UserRoleFormData>({
        resolver: zodResolver(userRoleFormSchema),
        mode: "onChange",
        defaultValues: {
            name: "",
            slug: "",
            description: "",
            ...initialData
        }
    });

    // Auto-generate slug from name if not in edit mode
    const nameValue = watch("name");
    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (!isEditMode && value) {
            // Generate slug from name
            const slugValue = value
                .toLowerCase()
                .replace(/[^a-z0-9\s-]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
                .trim();
            setValue('slug', slugValue);
        }
    };

    const onSubmitForm = (data: UserRoleFormData) => {
        onSubmit(data);
    };

    return (
        <Card className="p-6">
            <h3 className="text-sm font-semibold mb-4">{isEditMode ? "Edit Role" : "Create Role"}</h3>
            <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
                {/* Name Field */}
                <div>
                    <Label htmlFor="name" className="text-xs flex items-center mb-1.5">
                        <Type className="h-3 w-3 mr-1" />
                        Role Name *
                    </Label>
                    <Input
                        id="name"
                        type="text"
                        {...register("name")}
                        onChange={(e) => {
                            register("name").onChange(e);
                            handleNameChange(e);
                        }}
                        placeholder="e.g., Administrator, Editor, Viewer"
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
                        Slug *
                    </Label>
                    <Input
                        id="slug"
                        type="text"
                        {...register("slug")}
                        placeholder="e.g., administrator, editor, viewer"
                        className={`h-9 ${errors.slug ? "border-destructive" : ""}`}
                        disabled={isEditMode} // Usually slugs shouldn't be edited after creation
                    />
                    {errors.slug && (
                        <Description error>{errors.slug.message}</Description>
                    )}
                    {!isEditMode && (
                        <Description className="mt-1">
                            URL-friendly identifier (auto-generated from name)
                        </Description>
                    )}
                </div>

                {/* Description Field */}
                <div>
                    <Label htmlFor="description" className="text-xs flex items-center mb-1.5">
                        <Tag className="h-3 w-3 mr-1" />
                        Description *
                    </Label>
                    <Textarea
                        id="description"
                        {...register("description")}
                        placeholder="Describe the role's permissions and responsibilities..."
                        className={`min-h-[100px] ${errors.description ? "border-destructive" : ""}`}
                        rows={4}
                    />
                    {errors.description && (
                        <Description error>{errors.description.message}</Description>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                    {backButton}
                    <Button
                        type="submit"
                        size="sm"
                        variant="default"
                        className="text-xs"
                        disabled={isLoading || !isValid}
                    >
                        <Save className="h-3 w-3 mr-1" />
                        {isLoading ? "Saving..." : isEditMode ? "Update Role" : "Create Role"}
                    </Button>
                </div>
            </form>
        </Card>
    );
};