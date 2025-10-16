'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    Button,
    Input,
    Label,
    Card
} from '@synteraiq/design-system';
import { MultiSelector } from '@synteraiq/design-system/ui/MultiSelector';
import { User, Mail, Lock, Shield, Building } from 'lucide-react';
import type { Workspace, Role } from '../../client/types';

const addUserSchema = z.object({
    email: z.string().email("Invalid email address").min(1, "Email is required"),
    first_name: z.string().min(2, "First name must be at least 2 characters"),
    last_name: z.string().min(1, "Last name is required"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
            "Password must contain uppercase, lowercase, number, and special character"
        ),
    role_ids: z.array(z.string()).min(1, "At least one role is required"),
    workspace_ids: z.array(z.string()).optional(),
});

export type AddUserFormData = z.infer<typeof addUserSchema>;

interface AddUserDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: AddUserFormData) => Promise<void>;
    roles: Role[];
    workspaces: Workspace[];
    isLoading?: boolean;
}

export function AddUserDialog({
    open,
    onOpenChange,
    onSubmit,
    roles,
    workspaces,
    isLoading = false
}: AddUserDialogProps) {
    const {
        control,
        register,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm<AddUserFormData>({
        resolver: zodResolver(addUserSchema),
        mode: 'onChange',
        defaultValues: {
            email: '',
            first_name: '',
            last_name: '',
            password: '',
            role_ids: [],
            workspace_ids: []
        }
    });

    const onSubmitForm = async (data: AddUserFormData) => {
        await onSubmit(data);
        reset();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Add New User</DialogTitle>
                    <DialogDescription>
                        Create a new user account with password
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
                    {/* Email */}
                    <div>
                        <Label htmlFor="email" className="text-xs flex items-center mb-1.5">
                            <Mail className="h-3 w-3 mr-1" />
                            Email
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            {...register('email')}
                            placeholder="user@company.com"
                            className={`h-9 ${errors.email ? 'border-destructive' : ''}`}
                        />
                        {errors.email && (
                            <p className="text-xs text-destructive mt-1">{errors.email.message}</p>
                        )}
                    </div>

                    {/* Name Fields */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <Label htmlFor="first_name" className="text-xs flex items-center mb-1.5">
                                <User className="h-3 w-3 mr-1" />
                                First Name
                            </Label>
                            <Input
                                id="first_name"
                                {...register('first_name')}
                                placeholder="John"
                                className={`h-9 ${errors.first_name ? 'border-destructive' : ''}`}
                            />
                            {errors.first_name && (
                                <p className="text-xs text-destructive mt-1">{errors.first_name.message}</p>
                            )}
                        </div>
                        <div>
                            <Label htmlFor="last_name" className="text-xs mb-1.5">
                                Last Name
                            </Label>
                            <Input
                                id="last_name"
                                {...register('last_name')}
                                placeholder="Doe"
                                className={`h-9 ${errors.last_name ? 'border-destructive' : ''}`}
                            />
                            {errors.last_name && (
                                <p className="text-xs text-destructive mt-1">{errors.last_name.message}</p>
                            )}
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <Label htmlFor="password" className="text-xs flex items-center mb-1.5">
                            <Lock className="h-3 w-3 mr-1" />
                            Password
                        </Label>
                        <Input
                            id="password"
                            type="password"
                            {...register('password')}
                            placeholder="Min 8 chars, mixed case, number, special char"
                            className={`h-9 ${errors.password ? 'border-destructive' : ''}`}
                        />
                        {errors.password && (
                            <p className="text-xs text-destructive mt-1">{errors.password.message}</p>
                        )}
                    </div>

                    {/* Roles */}
                    <div>
                        <Controller
                            name="role_ids"
                            control={control}
                            render={({ field }) => (
                                <>
                                    <MultiSelector
                                        options={roles.map(role => ({ value: role.id, label: role.name }))}
                                        value={field.value}
                                        onChange={field.onChange}
                                        label="Roles"
                                        placeholder="Select roles"
                                        icon={<Shield className="h-3 w-3 mr-1" />}
                                        required
                                    />
                                    {errors.role_ids && (
                                        <p className="text-xs text-destructive mt-1">{errors.role_ids.message}</p>
                                    )}
                                </>
                            )}
                        />
                    </div>

                    {/* Business Units (optional) */}
                    <div>
                        <Controller
                            name="workspace_ids"
                            control={control}
                            render={({ field }) => (
                                <MultiSelector
                                    options={workspaces.map(ws => ({ value: ws.id, label: ws.name }))}
                                    value={field.value ?? []}
                                    onChange={field.onChange}
                                    label="Business Units (optional)"
                                    placeholder="Select business units"
                                    icon={<Building className="h-3 w-3 mr-1" />}
                                />
                            )}
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Creating...' : 'Create User'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

