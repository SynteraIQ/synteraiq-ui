import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Card, Description, Input, Label, Selector } from "@synteraiq/design-system";
import { Building, Mail, Send, User } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import type { Department, Workspace } from "../../client/types";
import { WorkspaceSelector } from "../workspaces/WorkspaceSelector";
import type { WorkspaceFormData } from "../workspaces/WorkspaceForm";

// Zod schema for invite user form validation
export const inviteUserFormSchema = z.object({
    email: z
        .email()
        .min(1, "Email is required"),
    first_name: z
        .string()
        .min(1, "First name is required")
        .min(2, "First name must be at least 2 characters"),
    last_name: z
        .string()
        .min(1, "Last name is required")
        .min(2, "Last name must be at least 2 characters"),
    role: z
        .string()
        .min(1, "Role is required"),
    workspace_ids: z
        .array(z.string())
        .min(1, "At least one workspace must be selected"),
    department_id: z
        .string()
        .min(1, "Department is required")
});

// Export the inferred type from the schema
export type InviteUserFormData = z.infer<typeof inviteUserFormSchema>;

interface InviteUserFormProps {
    roles: string[];
    workspaces: Workspace[];
    departments: Department[];
    onSubmit: (formData: InviteUserFormData) => void;
    onCreateWorkspace?: (data: WorkspaceFormData) => Promise<Workspace | void>;
    isLoading: boolean;
    isCreatingWorkspace?: boolean;
    backButton?: React.ReactNode;
    initialData?: InviteUserFormData;
    isEditMode?: boolean;
}

export const InviteUserForm = ({
    roles,
    workspaces,
    departments,
    onSubmit,
    onCreateWorkspace,
    isLoading,
    isCreatingWorkspace = false,
    backButton,
    initialData,
    isEditMode
}: InviteUserFormProps) => {

    const {
        control,
        register,
        handleSubmit,
        formState: { errors, isValid },
        reset,
        setValue
    } = useForm<InviteUserFormData>({
        resolver: zodResolver(inviteUserFormSchema),
        mode: "onChange",
        defaultValues: {
            email: "",
            first_name: "",
            last_name: "",
            role: "",
            workspace_ids: [],
            department_id: "",
            ...initialData
        }
    });

    const onSubmitForm = (data: InviteUserFormData) => {
        onSubmit(data);
        // Only reset the user data, keeping other selections
        setValue('email', '');
        setValue('first_name', '');
        setValue('last_name', '');

    };

    async function handleCreateWorkspace(data: WorkspaceFormData): Promise<void> {
        if (!onCreateWorkspace) return;
        await onCreateWorkspace(data);
    }

    return (
        <Card className="p-6">
            <h3 className="text-sm font-semibold mb-4">{isEditMode ? "Edit User Invitation" : "Invite User"}</h3>
            <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
                {/* Email Field */}
                <div>
                    <Label htmlFor="email" className="text-xs flex items-center mb-1.5">
                        <Mail className="h-3 w-3 mr-1" />
                        Email Address *
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        {...register("email")}
                        placeholder="user@example.com"
                        className={`h-9 ${errors.email ? "border-destructive" : ""}`}
                    />
                    {errors.email && (
                        <Description error>{errors.email.message}</Description>
                    )}
                </div>

                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <Label htmlFor="first_name" className="text-xs flex items-center mb-1.5">
                            <User className="h-3 w-3 mr-1" />
                            First Name *
                        </Label>
                        <Input
                            id="first_name"
                            type="text"
                            {...register("first_name")}
                            placeholder="John"
                            className={`h-9 ${errors.first_name ? "border-destructive" : ""}`}
                        />
                        {errors.first_name && (
                            <Description error>{errors.first_name.message}</Description>
                        )}
                    </div>
                    <div>
                        <Label htmlFor="last_name" className="text-xs mb-1.5">
                            Last Name *
                        </Label>
                        <Input
                            id="last_name"
                            type="text"
                            {...register("last_name")}
                            placeholder="Doe"
                            className={`h-9 ${errors.last_name ? "border-destructive" : ""}`}
                        />
                        {errors.last_name && (
                            <Description error>{errors.last_name.message}</Description>
                        )}
                    </div>
                </div>

                {/* Role Field */}
                <div>
                    <Controller
                        name="role"
                        control={control}
                        render={({ field }) => (
                            <>
                                <Selector
                                    options={roles.map(role => ({ value: role, label: role }))}
                                    value={field.value}
                                    onChange={field.onChange}
                                    label="Role *"
                                    placeholder="Select a role"
                                    emptyMessage="No roles available"
                                    icon={<User className="h-3 w-3 mr-1" />}
                                />
                                {errors.role && (
                                    <Description error>{errors.role.message}</Description>
                                )}
                            </>
                        )}
                    />
                </div>

                {/* Department Field */}
                <div>
                    <Controller
                        name="department_id"
                        control={control}
                        render={({ field }) => (
                            <>
                                <Selector
                                    options={departments.map(department => ({
                                        value: department.id,
                                        label: department.name
                                    }))}
                                    value={field.value}
                                    onChange={field.onChange}
                                    label="Department *"
                                    placeholder="Select a department"
                                    emptyMessage="No departments available"
                                    icon={<Building className="h-3 w-3 mr-1" />}
                                />
                                {errors.department_id && (
                                    <Description error>{errors.department_id.message}</Description>
                                )}
                            </>
                        )}
                    />
                </div>

                {/* Workspace Field */}
                <div>
                    <Controller
                        name="workspace_ids"
                        control={control}
                        render={({ field }) => (
                            <>
                                <WorkspaceSelector
                                    multiple
                                    workspaces={workspaces}
                                    value={field.value}
                                    onChange={field.onChange}
                                    onCreateWorkspace={handleCreateWorkspace}
                                    allowCreate={!!onCreateWorkspace}
                                    isCreating={isCreatingWorkspace}
                                />
                                {errors.workspace_ids && (
                                    <Description error>{errors.workspace_ids.message}</Description>
                                )}
                            </>
                        )}
                    />
                </div>
                <div className="flex items-center gap-2">
                    {backButton}
                    <Button
                        type="submit"
                        size="sm"
                        variant="default"
                        className="text-xs"
                        disabled={isLoading || !isValid}
                    >
                        <Send className="h-3 w-3 mr-1" />
                        {isLoading ? "Sending..." : isEditMode ? "Update Invitation" : "Send Invitation"}
                    </Button>
                </div>

            </form>
        </Card>
    );
};