import { Select } from '@synteraiq/design-system';
import { BaseFieldProps } from './field.types';
import { useFetchUsers } from '@/src/features/users/api/use-fetch-users';
import { User } from '@synteraiq/compliance-iq';

/**
 * ApproversField - Renders approvers selector field with loading and error states
 */
export function ApproversField({
    fieldName,
    fieldSchema,
    value,
    error,
    onChange,
    onBlur
}: BaseFieldProps) {
    const isDisabled = fieldSchema.ui?.disabled;
    const { data: usersResponse, isLoading: isLoadingUsers, isError: isUsersError } = useFetchUsers();
    const users = usersResponse?.data || [];

    return (
        <div key={fieldName}>
            <label className="text-sm font-medium text-foreground mb-2 block">
                {fieldSchema.label}
                {fieldSchema.required && <span className="text-destructive ml-1">*</span>}
            </label>
            {fieldSchema.description && (
                <p className="text-xs text-muted-foreground mb-2">
                    {fieldSchema.description}
                </p>
            )}

            {isLoadingUsers && (
                <div className="text-sm text-muted-foreground py-2">
                    Loading users...
                </div>
            )}

            {isUsersError && (
                <div className="text-sm text-destructive py-2">
                    Failed to load users
                </div>
            )}

            {!isLoadingUsers && !isUsersError && (
                <Select
                    options={users.map((user: User) => ({
                        value: user.id,
                        label: user.full_name,
                    }))}
                    placeholder={fieldSchema.ui?.placeholder || `Select ${fieldSchema.label.toLowerCase()}...`}
                    value={(value as User)?.id || ''}
                    onValueChange={(userId) => {
                        const selectedUser = users.find((u: User) => u.id === userId);
                        onChange(selectedUser);
                    }}
                    disabled={isDisabled}
                />
            )}
            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
        </div>
    );
}

