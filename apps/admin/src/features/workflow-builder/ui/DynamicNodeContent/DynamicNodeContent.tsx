import { cn } from '@synteraiq/design-system';
import { DynamicNodeContentProps } from './dynamic-node-content.types';
import { getNestedValue } from '../../utils/node-utils';

/**
 * DynamicNodeContent - Renders node content based on field mappings
 * 
 * Features:
 * - Renders paragraphs, key-value pairs, badges based on field type
 * - Supports nested property paths (e.g., 'selectedUser.full_name')
 * - Conditionally shows/hides fields based on value
 * - Displays placeholder text for empty values
 * - Applies custom styling classes
 * 
 * @example
 * ```tsx
 * <DynamicNodeContent
 *   data={{ user: { name: 'John' }, priority: 5 }}
 *   fields={[
 *     { 
 *       type: 'keyValue', 
 *       sourceField: 'user.name',
 *       label: 'User',
 *       placeholder: 'No user selected'
 *     },
 *     { type: 'keyValue', sourceField: 'priority', label: 'Priority' }
 *   ]}
 * />
 * ```
 */
export function DynamicNodeContent({ data, fields }: DynamicNodeContentProps) {
    return (
        <div className="text-xs space-y-1">
            {fields.map((field, index) => {
                // Get the value from data using the sourceField (which may be nested)
                const rawValue = getNestedValue(data, field.sourceField);

                // If valuePath is specified, get the nested property from rawValue
                const value = field.valuePath && rawValue
                    ? getNestedValue(rawValue, field.valuePath)
                    : rawValue;

                // Apply valueFormatter if provided (pass both rawValue and full node data)
                const formattedValue = field.valueFormatter && rawValue !== undefined && rawValue !== null
                    ? field.valueFormatter(rawValue, data)
                    : value;

                // Determine if we should show this field
                const hasValue = formattedValue !== undefined && formattedValue !== null && formattedValue !== '';
                const shouldShow = hasValue || field.showIfEmpty;

                if (!shouldShow) return null;

                // Use placeholder if no value
                const displayValue = hasValue ? formattedValue : (field.placeholder || '');

                switch (field.type) {
                    case 'paragraph':
                        return (
                            <p key={index} className={cn(
                                'text-muted-foreground',
                                !hasValue && 'italic opacity-70', // Style placeholder differently
                                field.className
                            )}>
                                {String(displayValue)}
                            </p>
                        );

                    case 'keyValue':
                        return (
                            <div key={index} className={cn('flex items-center gap-2', field.className)}>
                                <span className="font-medium">{field.label}:</span>
                                <span className={cn(
                                    'text-muted-foreground',
                                    !hasValue && 'italic opacity-70'
                                )}>
                                    {String(displayValue)}
                                </span>
                            </div>
                        );

                    case 'badge':
                        return (
                            <span key={index} className={cn(
                                'inline-block px-2 py-0.5 rounded text-xs',
                                !hasValue && 'opacity-70',
                                field.className
                            )}>
                                {String(displayValue)}
                            </span>
                        );

                    case 'icon':
                        return (
                            <div key={index} className={cn('flex items-center gap-1', field.className)}>
                                {displayValue && <span>{String(displayValue)}</span>}
                            </div>
                        );

                    default:
                        return null;
                }
            })}
        </div>
    );
}

