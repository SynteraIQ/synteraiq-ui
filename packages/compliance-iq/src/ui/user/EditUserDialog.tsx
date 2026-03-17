'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect, useMemo } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    Button,
    Input,
    Label,
    linearTokens
} from '@synteraiq/design-system';
import { Eye, EyeOff } from 'lucide-react';
import type { Role, User as UserType } from '../../client/types';

const newPasswordRules = (v: string) =>
  v.length >= 8 && /[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v);
const newPasswordMessage = 'At least 8 characters with uppercase, lowercase, and a number';

function getEditUserSchema(isSelf: boolean) {
  return z
    .object({
      first_name: z.string().min(2, 'First name must be at least 2 characters'),
      last_name: z.string().min(1, 'Last name is required'),
      role_ids: z.array(z.string()),
      current_password: z.string().optional(),
      new_password: z.string().optional(),
      confirm_new_password: z.string().optional(),
    })
    .superRefine((data, ctx) => {
      const hasAnyPw =
        !!(data.current_password?.trim() || data.new_password?.trim() || data.confirm_new_password?.trim());
      if (!hasAnyPw) return;
      if (isSelf) {
        if (!data.current_password?.trim())
          ctx.addIssue({ path: ['current_password'], message: 'Current password is required to change password', code: z.ZodIssueCode.custom });
        if (!data.new_password?.trim())
          ctx.addIssue({ path: ['new_password'], message: 'New password is required', code: z.ZodIssueCode.custom });
        else if (!newPasswordRules(data.new_password))
          ctx.addIssue({ path: ['new_password'], message: newPasswordMessage, code: z.ZodIssueCode.custom });
        if (!data.confirm_new_password?.trim())
          ctx.addIssue({ path: ['confirm_new_password'], message: 'Please confirm new password', code: z.ZodIssueCode.custom });
        else if (data.new_password !== data.confirm_new_password)
          ctx.addIssue({ path: ['confirm_new_password'], message: 'Passwords do not match', code: z.ZodIssueCode.custom });
      } else {
        if (!data.new_password?.trim())
          ctx.addIssue({ path: ['new_password'], message: 'New password is required', code: z.ZodIssueCode.custom });
        else if (!newPasswordRules(data.new_password))
          ctx.addIssue({ path: ['new_password'], message: newPasswordMessage, code: z.ZodIssueCode.custom });
        if (!data.confirm_new_password?.trim())
          ctx.addIssue({ path: ['confirm_new_password'], message: 'Please confirm new password', code: z.ZodIssueCode.custom });
        else if (data.new_password !== data.confirm_new_password)
          ctx.addIssue({ path: ['confirm_new_password'], message: 'Passwords do not match', code: z.ZodIssueCode.custom });
      }
    });
}

export type EditUserFormData = z.infer<ReturnType<typeof getEditUserSchema>>;

interface EditUserDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: EditUserFormData) => Promise<void>;
    user: UserType | null;
    roles: Role[];
    isLoading?: boolean;
    isSelf?: boolean;
    /** When true, show "Set new password" for another user (admin). Requires user.password permission. */
    canSetUserPassword?: boolean;
}

export function EditUserDialog({
    open,
    onOpenChange,
    onSubmit,
    user,
    roles,
    isLoading = false,
    isSelf = false,
    canSetUserPassword = false,
}: EditUserDialogProps) {
    const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const editUserSchema = useMemo(() => getEditUserSchema(isSelf), [isSelf]);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setValue
    } = useForm<EditUserFormData>({
        resolver: zodResolver(editUserSchema),
        mode: 'onChange',
        defaultValues: {
            first_name: '',
            last_name: '',
            role_ids: [],
            current_password: '',
            new_password: '',
            confirm_new_password: '',
        },
        values: user ? {
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            role_ids: user.roles?.map(r => typeof r === 'string' ? r : r.id) || [],
            current_password: '',
            new_password: '',
            confirm_new_password: '',
        } : undefined
    });

    // Initialize selected roles when user changes
    useEffect(() => {
        if (user) {
            const roleIds = user.roles?.map(r => typeof r === 'string' ? r : r.id) || [];
            setSelectedRoleIds(roleIds);
            setValue('role_ids', roleIds);
        }
    }, [user, setValue]);

    // ✅ Reset form when dialog closes
    useEffect(() => {
        if (!open) {
            reset(); // Reset form state
            setSelectedRoleIds([]); // Clear selected roles
        }
    }, [open, reset]);

    const onSubmitForm = async (data: EditUserFormData) => {
        await onSubmit(data);
    };

    const showPasswordSection = isSelf || (canSetUserPassword && !isSelf);
    if (!user) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={linearTokens.dialog.content}>
                <DialogHeader className={linearTokens.dialog.header}>
                    <DialogTitle className={linearTokens.dialog.title}>Edit user</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmitForm)} className={linearTokens.dialog.form}>
                    {/* Email (readonly) */}
                    <div className={linearTokens.dialog.field.container}>
                        <Label htmlFor="email" className={linearTokens.dialog.field.label}>
                            Email
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            value={user.email}
                            disabled
                            className={`${linearTokens.dialog.field.input} bg-muted`}
                        />
                        <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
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

                    {/* Change password (optional): self = current + new + confirm; admin = new + confirm */}
                    {showPasswordSection && (
                        <div className="space-y-3 pt-2 border-t border-border">
                            <Label className={linearTokens.dialog.field.label}>Change password (optional)</Label>
                            {isSelf && (
                                <div className={linearTokens.dialog.field.container}>
                                    <Label htmlFor="current_password" className={linearTokens.dialog.field.label}>
                                        Current password
                                    </Label>
                                    <div className="relative flex h-9 items-center rounded-md border border-input bg-transparent">
                                        <Input
                                            id="current_password"
                                            type={showCurrentPassword ? 'text' : 'password'}
                                            autoComplete="current-password"
                                            placeholder="••••••••"
                                            className={`${linearTokens.dialog.field.input} border-0 pr-9`}
                                            {...register('current_password')}
                                        />
                                        <button
                                            type="button"
                                            className="absolute right-2 text-muted-foreground hover:text-foreground"
                                            onClick={() => setShowCurrentPassword((p) => !p)}
                                            aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                                        >
                                            {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    {errors.current_password && (
                                        <p className="text-xs text-destructive mt-1">{errors.current_password.message}</p>
                                    )}
                                </div>
                            )}
                            <div className={linearTokens.dialog.field.container}>
                                <Label htmlFor="new_password" className={linearTokens.dialog.field.label}>
                                    New password
                                </Label>
                                <div className="relative flex h-9 items-center rounded-md border border-input bg-transparent">
                                    <Input
                                        id="new_password"
                                        type={showNewPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        placeholder="••••••••"
                                        className={`${linearTokens.dialog.field.input} border-0 pr-9`}
                                        {...register('new_password')}
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-2 text-muted-foreground hover:text-foreground"
                                        onClick={() => setShowNewPassword((p) => !p)}
                                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">At least 8 characters with uppercase, lowercase, and a number</p>
                                {errors.new_password && (
                                    <p className="text-xs text-destructive mt-1">{errors.new_password.message}</p>
                                )}
                            </div>
                            <div className={linearTokens.dialog.field.container}>
                                <Label htmlFor="confirm_new_password" className={linearTokens.dialog.field.label}>
                                    Confirm new password
                                </Label>
                                <div className="relative flex h-9 items-center rounded-md border border-input bg-transparent">
                                    <Input
                                        id="confirm_new_password"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        placeholder="••••••••"
                                        className={`${linearTokens.dialog.field.input} border-0 pr-9`}
                                        {...register('confirm_new_password')}
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-2 text-muted-foreground hover:text-foreground"
                                        onClick={() => setShowConfirmPassword((p) => !p)}
                                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                {errors.confirm_new_password && (
                                    <p className="text-xs text-destructive mt-1">{errors.confirm_new_password.message}</p>
                                )}
                            </div>
                        </div>
                    )}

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
                            {isLoading ? 'Saving...' : 'Update'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

