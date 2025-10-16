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
import { User, Mail, Shield, Building } from 'lucide-react';
import type { Workspace, Role } from '../../client/types';

const inviteUserSchema = z.object({
    email: z.string().email("Invalid email address").min(1, "Email is required"),
    first_name: z.string().min(2, "First name must be at least 2 characters"),
    last_name: z.string().min(1, "Last name is required"),
    role_ids: z.array(z.string()).min(1, "At least one role is required"),
    workspace_ids: z.array(z.string()).optional(),
});

export type InviteUserFormData = z.infer<typeof inviteUserSchema>;

interface InviteUserDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: InviteUserFormData) => Promise<void>;
    roles: Role[];
    workspaces: Workspace[];
    isLoading?: boolean;
}

export function InviteUserDialog({
    open,
    onOpenChange,
    onSubmit,
    roles,
    workspaces,
    isLoading = false
}: InviteUserDialogProps) {
    const {
        control,
        register,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm<InviteUserFormData>({
        resolver: zodResolver(inviteUserSchema),
        mode: 'onChange',
        defaultValues: {
            email: '',
            first_name: '',
            last_name: '',
            role_ids: [],
            workspace_ids: []
        }
    });

    const onSubmitForm = async (data: InviteUserFormData) => {
        await onSubmit(data);
        reset();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Invite User</DialogTitle>
                    <DialogDescription>
                        Send an email invitation to join your organization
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

                    {/* Info Card */}
                    <Card className="p-3 bg-muted/30">
                        <p className="text-xs text-muted-foreground">
                            An invitation email will be sent with a secure link to set up their account.
                        </p>
                    </Card>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" size="sm" disabled={isLoading}>
                            {isLoading ? 'Sending...' : 'Send Invitation'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

