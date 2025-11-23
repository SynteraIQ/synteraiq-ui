// @ts-nocheck - This is a template file with placeholders
/**
 * ✨ LINEAR-STYLE LIST PAGE TEMPLATE ✨
 * 
 * USE THIS TEMPLATE for all new list pages.
 * This enforces our Linear-style design system.
 * 
 * DO NOT:
 * ❌ Add PageHeader (breadcrumb shows context)
 * ❌ Add manual padding/spacing (IQPanelView handles it)
 * ❌ Create custom tables (use LinearTable)
 * ❌ Add custom search bars (LinearTable has built-in search)
 * 
 * DO:
 * ✅ Use IQPanelView as the wrapper
 * ✅ Use LinearTable for data display
 * ✅ Keep it simple and clean
 * ✅ Follow this exact structure
 */

'use client';

import { useState } from 'react';
import {
    IQPanelView,
    Button,
    LinearTable,
    LinearTableColumn,
    type IQPanelAction
} from '@synteraiq/design-system';
import { Edit2, Trash2, PlusIcon } from 'lucide-react';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';

// 1. Define your data type
interface YourEntity {
    id: string;
    name: string;
    description?: string;
    // ... other fields
}

export const YourListViewComponent = () => {
    const { hasPermissions } = usePermissions();
    const [selectedItem, setSelectedItem] = useState<YourEntity | null>(null);

    // 2. Fetch your data
    // const { data, isLoading, error } = useFetchYourEntities();
    const items: YourEntity[] = []; // Replace with actual data

    // 3. Define table columns (no width properties!)
    const columns: LinearTableColumn<YourEntity>[] = [
        {
            key: 'name',
            label: 'Name',
            render: (item: YourEntity) => (
                <div className="flex items-center gap-2.5">
                    <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{item.name}</p>
                        {item.description && (
                            <p className="text-xs text-muted-foreground/70 truncate">
                                {item.description}
                            </p>
                        )}
                    </div>
                </div>
            )
        },
        // Add more columns as needed
    ];

    // 4. Define quick actions (optional)
    const quickActions: IQPanelAction[] = [
        ...(hasPermissions(PERMISSIONS.YOUR_ENTITY.CREATE) ? [{
            id: 'create-item',
            label: 'Create Item',
            onClick: () => console.log('Create')
        }] : [])
    ];

    // 5. Handler functions
    const handleEdit = (item: YourEntity) => {
        console.log('Edit:', item);
    };

    const handleDelete = (item: YourEntity) => {
        console.log('Delete:', item);
    };

    return (
        <IQPanelView 
            inputPlaceholder="Ask about items..."
            quickActions={quickActions}
        >
            {/* No PageHeader! Breadcrumb shows context */}
            {/* No manual padding! IQPanelView handles it */}
            
            <LinearTable
                data={items}
                columns={columns}
                searchFields={['name', 'description']}
                searchPlaceholder="Search items..."
                itemName="items"
                onRowClick={setSelectedItem}
                selectedItem={selectedItem}
                getItemId={(item) => item.id}
                renderRowActions={(item) => (
                    <div className="flex items-center gap-1">
                        {hasPermissions(PERMISSIONS.YOUR_ENTITY.UPDATE) && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleEdit(item);
                                }}
                                className="h-6 w-6 p-0 hover:bg-muted"
                            >
                                <Edit2 className="h-3 w-3 text-muted-foreground" />
                            </Button>
                        )}
                        {hasPermissions(PERMISSIONS.YOUR_ENTITY.DELETE) && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(item);
                                }}
                                className="h-6 w-6 p-0 hover:bg-destructive/10 hover:text-destructive"
                            >
                                <Trash2 className="h-3 w-3 text-muted-foreground" />
                            </Button>
                        )}
                    </div>
                )}
            />
        </IQPanelView>
    );
};

export const YourListView = exportWithPermissions(
    YourListViewComponent,
    [PERMISSIONS.YOUR_ENTITY.READ]
);

