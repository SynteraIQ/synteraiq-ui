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
    Card,
    linearTokens
} from '@synteraiq/design-system';
import { MultiSelector } from '@synteraiq/design-system/ui/MultiSelector';
import { User, Mail, Shield, Building } from 'lucide-react';
import type { Workspace, Role } from '../../client/types';

const inviteUserSchema = z.object({
    email: z.string().email("Invalid email address").min(1, "Email is required"),
    first_name: z.string().min(2, "First name must be at least 2 characters"),
    last_name: z.string().min(1, "Last name is required"),
    role_ids: z.array(z.string()).min(1, "At least one role is required"),
});

export type InviteUserFormData = z.infer<typeof inviteUserSchema>;

interface InviteUserDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: InviteUserFormData) => Promise<void>;
    roles: Role[];
    isLoading?: boolean;
}

export function InviteUserDialog({
    open,
    onOpenChange,
    onSubmit,
    roles,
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
            role_ids: []
        }
    });

    const onSubmitForm = async (data: InviteUserFormData) => {
        await onSubmit(data);
        reset();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={linearTokens.dialog.content}>
                <DialogHeader className={linearTokens.dialog.header}>
                    <DialogTitle className={linearTokens.dialog.title}>Invite user</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmitForm)} className={linearTokens.dialog.form}>
                    {/* Email */}
                    <div className={linearTokens.dialog.field.container}>
                        <Label htmlFor="email" className={linearTokens.dialog.field.label}>
                            Email
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            {...register('email')}
                            placeholder="user@company.com"
                            className={`${linearTokens.dialog.field.input} ${errors.email ? 'border-destructive' : ''}`}
                        />
                        {errors.email && (
                            <p className="text-xs text-destructive mt-1">{errors.email.message}</p>
                        )}
                    </div>

                    {/* Name Fields */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className={linearTokens.dialog.field.container}>
                            <Label htmlFor="first_name" className={linearTokens.dialog.field.label}>
                                First Name
                            </Label>
                            <Input
                                id="first_name"
                                {...register('first_name')}
                                placeholder="John"
                                className={`${linearTokens.dialog.field.input} ${errors.first_name ? 'border-destructive' : ''}`}
                            />
                            {errors.first_name && (
                                <p className="text-xs text-destructive mt-1">{errors.first_name.message}</p>
                            )}
                        </div>
                        <div className={linearTokens.dialog.field.container}>
                            <Label htmlFor="last_name" className={linearTokens.dialog.field.label}>
                                Last Name
                            </Label>
                            <Input
                                id="last_name"
                                {...register('last_name')}
                                placeholder="Doe"
                                className={`${linearTokens.dialog.field.input} ${errors.last_name ? 'border-destructive' : ''}`}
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

                    {/* Info Card */}
                    <Card className="p-3 bg-muted/30">
                        <p className="text-xs text-muted-foreground">
                            An invitation email will be sent with a secure link to set up their account.
                        </p>
                    </Card>

                    {/* Actions */}
                    <div className={linearTokens.dialog.footer}>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            disabled={isLoading}
                            className={linearTokens.dialog.cancelButton}
                        >
                            Cancel
                        </Button>
                        <Button 
                            type="submit" 
                            size="sm" 
                            disabled={isLoading}
                            className={linearTokens.dialog.submitButton}
                        >
                            {isLoading ? 'Sending...' : 'Send Invite'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

