import { Select } from '@synteraiq/design-system';
import { BaseFieldProps } from './field.types';
import { useFetchUsers } from './Fetch/users/useFetchUsers';
import { useFetchRolesForWorkflow } from './Fetch/roles/useFetchRolesForWorkflow';
import { useFetchBusinessRolesForWorkflow } from './Fetch/business-roles/useFetchBusinessRolesForWorkflow';

/**
 * Helper to extract specific fields from an object
 */
function extractFields<T extends Record<string, unknown>>(
    obj: T,
    fields: string[]
): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    fields.forEach(field => {
        if (field in obj) {
            result[field] = obj[field];
        }
    });
    return result;
}

/**
 * Helper to get nested property value from an object
 */
function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
    return path.split('.').reduce((current, key) => {
        return current && typeof current === 'object' ? (current as Record<string, unknown>)[key] : undefined;
    }, obj as unknown);
}

/**
 * FetchField - Generic field component for fetching and selecting data from APIs
 * 
 * Features:
 * - Configurable data source (users, departments, etc.)
 * - Configurable display field (what to show in dropdown)
 * - Configurable value field (what to use for matching)
 * - Configurable store fields (what fields to save in form data)
 */
export function FetchField({
    fieldName,
    fieldSchema,
    value,
    error,
    onChange,
    onBlur
}: BaseFieldProps) {
    const isDisabled = fieldSchema.ui?.disabled;
    const fetchConfig = fieldSchema.fetch;

    // Fetch data from all sources (hooks must be called unconditionally)
    const usersData = useFetchUsers();
    const rolesData = useFetchRolesForWorkflow();
    const businessRolesData = useFetchBusinessRolesForWorkflow();

    // Validate fetch configuration
    if (!fetchConfig) {
        return (
            <div key={fieldName}>
                <p className="text-sm text-destructive">
                    FetchField requires fetch configuration
                </p>
            </div>
        );
    }

    // Select the appropriate data source
    const sourceMap: Record<string, { data: unknown[]; isLoading: boolean; isError: boolean }> = {
        users: usersData,
        roles: rolesData,
        businessRoles: businessRolesData,
    };

    const selectedSource = sourceMap[fetchConfig.source];

    if (!selectedSource) {
        return (
            <div key={fieldName}>
                <p className="text-sm text-destructive">
                    Unsupported fetch source: {fetchConfig.source}
                </p>
            </div>
        );
    }

    const { data, isLoading, isError } = selectedSource;

    // Extract the current value field from the stored value
    const currentValueField = value && typeof value === 'object'
        ? getNestedValue(value as Record<string, unknown>, fetchConfig.valueField)
        : undefined;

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

            {isLoading && (
                <div className="text-sm text-muted-foreground py-2">
                    Loading {fetchConfig.source}...
                </div>
            )}

            {isError && (
                <div className="text-sm text-destructive py-2">
                    Failed to load {fetchConfig.source}
                </div>
            )}

            {!isLoading && !isError && (
                <Select
                    options={(data as Record<string, unknown>[]).map((item) => ({
                        value: String(getNestedValue(item, fetchConfig.valueField)),
                        label: String(getNestedValue(item, fetchConfig.displayField)),
                    }))}
                    placeholder={fieldSchema.ui?.placeholder || `Select ${fieldSchema.label.toLowerCase()}...`}
                    value={currentValueField ? String(currentValueField) : ''}
                    onValueChange={(selectedValue) => {
                        // Find the selected item
                        const selectedItem = (data as Record<string, unknown>[]).find(
                            (item) => String(getNestedValue(item, fetchConfig.valueField)) === selectedValue
                        );

                        if (selectedItem) {
                            // If storeFields is specified, extract only those fields
                            if (fetchConfig.storeFields && fetchConfig.storeFields.length > 0) {
                                const extractedData = extractFields(selectedItem, fetchConfig.storeFields);
                                onChange(extractedData);
                            } else {
                                // Otherwise, store the entire object
                                onChange(selectedItem);
                            }
                        } else {
                            onChange(undefined);
                        }
                    }}
                    disabled={isDisabled}
                />
            )}
            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
        </div>
    );
}

