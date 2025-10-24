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
    DialogFooter,
    Button,
    Input,
    Label,
    Card,
    linearTokens
} from '@synteraiq/design-system';
import { User, Mail, Shield, Building } from 'lucide-react';
import type { Workspace, Role } from '../../client/types';

const inviteUserSchema = z.object({
    email: z.string().email("Invalid email address").min(1, "Email is required"),
    first_name: z.string().min(2, "First name must be at least 2 characters"),
    last_name: z.string().min(1, "Last name is required"),
    role_ids: z.array(z.string()).optional().default([]),  // Optional - roles managed via dedicated dialog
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
                    <div className={linearTokens.dialog.field.container}>
                        <Label className={linearTokens.dialog.field.label}>
                            Roles *
                        </Label>
                        <Controller
                            name="role_ids"
                            control={control}
                            render={({ field }) => (
                                <>
                                    <Card className="p-3 space-y-2">
                                        {roles.map(role => (
                                            <div key={role.id} className="flex items-center space-x-2 py-1 hover:bg-muted/50 rounded px-2 -mx-2">
                                                <input
                                                    type="checkbox"
                                                    checked={field.value?.includes(role.id)}
                                                    onChange={(e) => {
                                                        const newValue = e.target.checked
                                                            ? [...(field.value || []), role.id]
                                                            : field.value?.filter(id => id !== role.id) || [];
                                                        field.onChange(newValue);
                                                    }}
                                                    id={`role-${role.id}`}
                                                    className="h-4 w-4 rounded border-gray-300"
                                                />
                                                <label
                                                    htmlFor={`role-${role.id}`}
                                                    className="flex-1 cursor-pointer text-sm font-medium"
                                                >
                                                    {role.name}
                                                </label>
                                            </div>
                                        ))}
                                    </Card>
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
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            disabled={isLoading}
                            className="h-9 text-sm"
                        >
                            Cancel
                        </Button>
                        <Button 
                            type="submit" 
                            size="sm" 
                            disabled={isLoading}
                            className="h-9 text-sm"
                        >
                            {isLoading ? 'Sending...' : 'Send Invite'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

