'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useState } from 'react';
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
import { User, Mail, Lock, Shield, Building, Eye, EyeOff } from 'lucide-react';
import type { Workspace, Role } from '../../client/types';

const addUserSchema = z.object({
    email: z.string().email("Invalid email address").min(1, "Email is required"),
    first_name: z.string().min(2, "First name must be at least 2 characters"),
    last_name: z.string().min(1, "Last name is required"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .refine(
            (val) => /[a-z]/.test(val) && /[A-Z]/.test(val) && /\d/.test(val) && /[^A-Za-z0-9]/.test(val),
            "Password must contain uppercase, lowercase, number, and special character (e.g. # ( ) @ $)"
        ),
    role_ids: z.array(z.string()),  // Roles managed via dedicated dialog - always empty array from form
});

export type AddUserFormData = z.infer<typeof addUserSchema>;

interface AddUserDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: AddUserFormData) => Promise<void>;
    roles: Role[];
    isLoading?: boolean;
}

export function AddUserDialog({
    open,
    onOpenChange,
    onSubmit,
    roles,
    isLoading = false
}: AddUserDialogProps) {
    const [showPassword, setShowPassword] = useState(false);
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
            role_ids: []
        }
    });

    // ✅ Reset form when dialog closes
    useEffect(() => {
        if (!open) {
            reset();
        }
    }, [open, reset]);

    const onSubmitForm = async (data: AddUserFormData) => {
        await onSubmit(data);
        reset();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={linearTokens.dialog.content}>
                <DialogHeader className={`${linearTokens.dialog.header} relative z-10 bg-background`}>
                    <DialogTitle className={linearTokens.dialog.title}>Add user</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmitForm)} className={`${linearTokens.dialog.form} relative z-0`}>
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
                                className={`${linearTokens.dialog.field.input} ${errors.last_name ? 'border-destructive' : ''}`}
                            />
                            {errors.last_name && (
                                <p className="text-xs text-destructive mt-1">{errors.last_name.message}</p>
                            )}
                        </div>
                    </div>

                    {/* Password */}
                    <div className={linearTokens.dialog.field.container}>
                        <Label htmlFor="password" className={linearTokens.dialog.field.label}>
                            Password
                        </Label>
                        <div className={`relative isolate flex h-9 items-center rounded-md border bg-transparent shadow-xs ${errors.password ? 'border-destructive' : 'border-input'}`}>
                            <Input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                {...register('password')}
                                className={`${linearTokens.dialog.field.input} flex-1 min-w-0 border-0 rounded-l-md rounded-r-none bg-transparent shadow-none focus-visible:ring-0 ${errors.password ? 'border-destructive' : ''}`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((p) => !p)}
                                className="z-10 flex h-full shrink-0 items-center justify-center px-2.5 text-muted-foreground hover:text-foreground rounded-r-md"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="text-xs text-destructive mt-1">{errors.password.message}</p>
                        )}
                    </div>

                    {/* Note: Roles managed via dedicated dialog (ShieldCheck icon on user row) */}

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
                            {isLoading ? 'Creating...' : 'Create'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

