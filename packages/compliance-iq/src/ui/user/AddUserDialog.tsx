'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useState, useMemo } from 'react';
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
import { Mail, Eye, EyeOff, Hash, CheckCircle2, AlertCircle, Loader2, UserPlus } from 'lucide-react';
import type { Role } from '../../client/types';

// ─── Schema ──────────────────────────────────────────────────────────────────

const addUserSchema = z.object({
    email: z.string().min(1, 'Email or Employee ID is required').max(255),
    first_name: z.string().min(2, 'At least 2 characters'),
    last_name: z.string().min(1, 'Last name is required'),
    password: z
        .string()
        .min(8, 'At least 8 characters')
        .refine(
            (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v),
            'Need uppercase, lowercase, number & special char'
        ),
    role_ids: z.array(z.string()),
});

export type AddUserFormData = z.infer<typeof addUserSchema>;

// ─── Helpers ─────────────────────────────────────────────────────────────────

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function passwordStrength(p: string): 0 | 1 | 2 | 3 | 4 {
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/\d/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score as 0 | 1 | 2 | 3 | 4;
}

const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'] as const;
const strengthColor = [
    '',
    'bg-red-400',
    'bg-amber-400',
    'bg-yellow-400',
    'bg-green-500',
] as const;

// ─── Props ────────────────────────────────────────────────────────────────────

interface AddUserDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: AddUserFormData) => Promise<void>;
    roles: Role[];
    isLoading?: boolean;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function AddUserDialog({
    open,
    onOpenChange,
    onSubmit,
    roles,
    isLoading = false,
}: AddUserDialogProps) {
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
        reset,
        watch,
    } = useForm<AddUserFormData>({
        resolver: zodResolver(addUserSchema),
        mode: 'onChange',
        defaultValues: { email: '', first_name: '', last_name: '', password: '', role_ids: [] },
    });

    const identifierValue = watch('email') ?? '';
    const passwordValue = watch('password') ?? '';

    // Auto-detect identifier type as user types
    const identifierKind = useMemo<'email' | 'userid' | 'empty'>(() => {
        if (!identifierValue.trim()) return 'empty';
        return isEmail(identifierValue) ? 'email' : 'userid';
    }, [identifierValue]);

    const pwStrength = passwordStrength(passwordValue);

    useEffect(() => {
        if (!open) reset();
    }, [open, reset]);

    const onSubmitForm = async (data: AddUserFormData) => {
        await onSubmit(data);
        reset();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={linearTokens.dialog.content}>
                {/* ── Header ── */}
                <DialogHeader className={`${linearTokens.dialog.header} relative z-10 bg-background`}>
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                            <UserPlus className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                            <DialogTitle className={linearTokens.dialog.title}>Add user</DialogTitle>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Use an email address or an employee ID to create a new account.
                            </p>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmitForm)} className={`${linearTokens.dialog.form} relative z-0 space-y-4`}>

                    {/* ── Identifier ── */}
                    <div className={linearTokens.dialog.field.container}>
                        <Label htmlFor="email" className={linearTokens.dialog.field.label}>
                            Email or Employee ID <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                            {/* Leading icon */}
                            <div className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground">
                                {identifierKind === 'email'
                                    ? <Mail className="h-3.5 w-3.5" />
                                    : identifierKind === 'userid'
                                        ? <Hash className="h-3.5 w-3.5" />
                                        : <Mail className="h-3.5 w-3.5" />
                                }
                            </div>
                            <Input
                                id="email"
                                type="text"
                                autoComplete="off"
                                {...register('email')}
                                placeholder="emp001@gmrgroup.in  or  EMP12345"
                                className={`${linearTokens.dialog.field.input} pl-8 pr-28 ${errors.email ? 'border-destructive' : ''}`}
                            />
                            {/* Trailing auto-detect badge */}
                            {identifierKind !== 'empty' && (
                                <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
                                    {identifierKind === 'email' ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-green-50 border border-green-200 px-2 py-0.5 text-[10px] font-medium text-green-700">
                                            <CheckCircle2 className="h-2.5 w-2.5" />
                                            Email
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                                            <Hash className="h-2.5 w-2.5" />
                                            Employee ID
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Contextual hint below input */}
                        {identifierKind === 'userid' && (
                            <div className="mt-1.5 flex items-start gap-1.5 rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1.5">
                                <AlertCircle className="mt-0.5 h-3 w-3 shrink-0 text-amber-600" />
                                <p className="text-[11px] text-amber-800 leading-relaxed">
                                    This ID will be resolved to an email via the corporate directory (LDAP) when the account is created.
                                </p>
                            </div>
                        )}
                        {identifierKind === 'email' && !errors.email && (
                            <p className="mt-1 text-[11px] text-muted-foreground">
                                A welcome email will be sent to this address.
                            </p>
                        )}
                        {errors.email && (
                            <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
                        )}
                    </div>

                    {/* ── Name ── */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className={linearTokens.dialog.field.container}>
                            <Label htmlFor="first_name" className={linearTokens.dialog.field.label}>
                                First Name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="first_name"
                                placeholder="Sudha"
                                {...register('first_name')}
                                className={`${linearTokens.dialog.field.input} ${errors.first_name ? 'border-destructive' : ''}`}
                            />
                            {errors.first_name && (
                                <p className="mt-1 text-xs text-destructive">{errors.first_name.message}</p>
                            )}
                        </div>
                        <div className={linearTokens.dialog.field.container}>
                            <Label htmlFor="last_name" className={linearTokens.dialog.field.label}>
                                Last Name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="last_name"
                                placeholder="Rao"
                                {...register('last_name')}
                                className={`${linearTokens.dialog.field.input} ${errors.last_name ? 'border-destructive' : ''}`}
                            />
                            {errors.last_name && (
                                <p className="mt-1 text-xs text-destructive">{errors.last_name.message}</p>
                            )}
                        </div>
                    </div>

                    {/* ── Password ── */}
                    <div className={linearTokens.dialog.field.container}>
                        <Label htmlFor="password" className={linearTokens.dialog.field.label}>
                            Password <span className="text-destructive">*</span>
                        </Label>
                        <div className={`relative isolate flex h-9 items-center rounded-md border bg-transparent shadow-xs ${errors.password ? 'border-destructive' : 'border-input'}`}>
                            <Input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                placeholder="Min 8 chars • A-Z • 0-9 • symbol"
                                {...register('password')}
                                className={`${linearTokens.dialog.field.input} flex-1 min-w-0 border-0 rounded-l-md rounded-r-none bg-transparent shadow-none focus-visible:ring-0 placeholder:text-xs`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((p) => !p)}
                                className="z-10 flex h-full shrink-0 items-center justify-center px-2.5 text-muted-foreground hover:text-foreground rounded-r-md"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>

                        {/* Strength bar — only when user has typed something */}
                        {passwordValue.length > 0 && (
                            <div className="mt-2 space-y-1">
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4].map((i) => (
                                        <div
                                            key={i}
                                            className={`h-1 flex-1 rounded-full transition-colors duration-200 ${
                                                i <= pwStrength ? strengthColor[pwStrength] : 'bg-muted'
                                            }`}
                                        />
                                    ))}
                                </div>
                                <p className={`text-[11px] font-medium ${
                                    pwStrength <= 1 ? 'text-red-500'
                                    : pwStrength === 2 ? 'text-amber-500'
                                    : pwStrength === 3 ? 'text-yellow-600'
                                    : 'text-green-600'
                                }`}>
                                    {strengthLabel[pwStrength]}
                                </p>
                            </div>
                        )}

                        {errors.password && (
                            <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>
                        )}
                    </div>

                    {/* ── Footer ── */}
                    <DialogFooter className="pt-1">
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
                            disabled={isLoading || !isValid}
                            className="h-9 text-sm min-w-[90px]"
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-1.5">
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    Creating…
                                </span>
                            ) : (
                                'Create user'
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
