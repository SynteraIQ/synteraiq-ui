'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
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
    Checkbox,
    Badge,
    linearTokens
} from '@synteraiq/design-system';
import { MultiSelector } from '@synteraiq/design-system/ui/MultiSelector';
import { User, Mail, Shield, Building, AlertCircle } from 'lucide-react';
import type { Workspace, Role, User as UserType } from '../../client/types';

const editUserSchema = z.object({
    first_name: z.string().min(2, "First name must be at least 2 characters"),
    last_name: z.string().min(1, "Last name is required"),
    role_ids: z.array(z.string()).min(1, "At least one role is required"),
});

export type EditUserFormData = z.infer<typeof editUserSchema>;

interface EditUserDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: EditUserFormData) => Promise<void>;
    user: UserType | null;
    roles: Role[];
    isLoading?: boolean;
    isSelf?: boolean;
}

export function EditUserDialog({
    open,
    onOpenChange,
    onSubmit,
    user,
    roles,
    isLoading = false,
    isSelf = false
}: EditUserDialogProps) {
    const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
    
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setValue
    } = useForm<EditUserFormData>({
        resolver: zodResolver(editUserSchema),
        mode: 'onChange',
        values: user ? {
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            role_ids: user.roles?.map(r => typeof r === 'string' ? r : r.id) || []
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

    const handleRoleChange = (newRoleIds: string[]) => {
        setSelectedRoleIds(newRoleIds);
        setValue('role_ids', newRoleIds, { shouldValidate: true });
    };

    const onSubmitForm = async (data: EditUserFormData) => {
        await onSubmit(data);
    };

    console.log('EditUserDialog - isSelf prop:', isSelf);
    console.log('EditUserDialog - user:', user);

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

                    {/* Roles */}
                    <div>
                        <Label className="text-xs mb-2 flex items-center">
                            <Shield className="h-3 w-3 mr-1" />
                            Roles *
                        </Label>
                        {isSelf ? (
                            <Card className="p-3">
                                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                                    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="font-medium">Cannot modify your own roles</p>
                                        <p className="text-xs mt-1">Ask another administrator to change your role assignments for security reasons.</p>
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            {user?.roles?.map(role => (
                                                <Badge key={role.id} variant="secondary" className="text-xs">
                                                    {role.name}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ) : (
                            <>
                                <Card className="p-3 space-y-2">
                                    {roles.map(role => (
                                        <div key={role.id} className="flex items-center space-x-2 py-1 hover:bg-muted/50 rounded px-2 -mx-2">
                                            <Checkbox
                                                checked={selectedRoleIds.includes(role.id)}
                                                onCheckedChange={(checked) => {
                                                    if (checked) {
                                                        handleRoleChange([...selectedRoleIds, role.id]);
                                                    } else {
                                                        handleRoleChange(selectedRoleIds.filter(id => id !== role.id));
                                                    }
                                                }}
                                                id={`role-${role.id}`}
                                                className="mt-0.5"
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
                    </div>

                  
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
                            {isLoading ? 'Saving...' : 'Update'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

