'use client';

/**
 * Dynamic Dashboard Demo Page
 * 
 * Showcases the schema-driven dynamic dashboard system with multiple examples.
 * Each tab demonstrates different capabilities and use cases.
 * Features an editable JSON sidebar for live schema editing.
 */

import React, { useState, useEffect } from 'react';
import { DynamicRenderer, BaseComponentSchema, Button, TextArea } from '@synteraiq/design-system';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@synteraiq/design-system';
import { Code2, X, Copy, RotateCcw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useFetchComponentRegistry } from '@/src/features/shared/dynamic-dashboards/api/useFetchComponentRegistry';
import { componentRegistry } from '@synteraiq/design-system';

// ============================================================================
// EXAMPLE SCHEMAS
// ============================================================================

/**
 * Example 1: Simple Table
 * Basic table with search functionality
 */
const SIMPLE_TABLE_SCHEMA: BaseComponentSchema = {
    id: 'users_table',
    type: 'table',
    props: {
        columns: [
            { key: 'id', label: 'ID', type: 'number' },
            { key: 'name', label: 'Name', type: 'text' },
            { key: 'email', label: 'Email', type: 'text' },
            { key: 'role', label: 'Role', type: 'badge' },
            { key: 'joinDate', label: 'Join Date', type: 'date' },
        ],
        data: [
            { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', joinDate: '2023-01-15' },
            { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', joinDate: '2023-02-20' },
            { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Manager', joinDate: '2023-03-10' },
            { id: 4, name: 'Alice Williams', email: 'alice@example.com', role: 'User', joinDate: '2023-04-05' },
            { id: 5, name: 'Charlie Brown', email: 'charlie@example.com', role: 'Admin', joinDate: '2023-05-12' },
        ],
        searchFields: ['name', 'email', 'role'],
        searchPlaceholder: 'Search users...',
        itemName: 'users',
    },
};

/**
 * Example 2: Nested Layouts
 * Grid layouts with responsive columns
 */
const NESTED_LAYOUT_SCHEMA: BaseComponentSchema = {
    id: 'dashboard_grid',
    type: 'layout',
    props: {
        // Note: Don't use 'direction' when using CSS Grid - it adds conflicting flex classes
        gap: '4',
        className: 'grid grid-cols-12',
        children: [
            {
                id: 'departments_table',
                type: 'table',
                layout: {
                    colSpan: { xs: 12, md: 6 },
                    className: 'bg-white p-4 rounded-lg shadow',
                },
                props: {
                    columns: [
                        { key: 'name', label: 'Department', type: 'text' },
                        { key: 'headCount', label: 'Head Count', type: 'number' },
                        { key: 'budget', label: 'Budget', type: 'number' },
                    ],
                    data: [
                        { name: 'Engineering', headCount: 25, budget: 500000 },
                        { name: 'Sales', headCount: 15, budget: 300000 },
                        { name: 'Marketing', headCount: 10, budget: 200000 },
                        { name: 'HR', headCount: 5, budget: 150000 },
                    ],
                    searchFields: ['name'],
                    itemName: 'departments',
                },
            },
            {
                id: 'projects_table',
                type: 'table',
                layout: {
                    colSpan: { xs: 12, md: 6 },
                    className: 'bg-white p-4 rounded-lg shadow',
                },
                props: {
                    columns: [
                        { key: 'name', label: 'Project', type: 'text' },
                        { key: 'status', label: 'Status', type: 'badge' },
                        { key: 'progress', label: 'Progress', type: 'number' },
                    ],
                    data: [
                        { name: 'Website Redesign', status: 'Active', progress: 75 },
                        { name: 'Mobile App', status: 'Active', progress: 50 },
                        { name: 'API v2', status: 'Planning', progress: 10 },
                        { name: 'Database Migration', status: 'Completed', progress: 100 },
                    ],
                    searchFields: ['name', 'status'],
                    itemName: 'projects',
                },
            },
        ],
    },
};

/**
 * Example 3: Complex Dashboard
 * Mix of layouts and tables in nested structure
 */
const COMPLEX_DASHBOARD_SCHEMA: BaseComponentSchema = {
    id: 'main_dashboard',
    type: 'layout',
    props: {
        direction: 'column',
        gap: '6',
        children: [
            {
                id: 'top_section',
                type: 'layout',
                props: {
                    direction: 'row',
                    gap: '4',
                    className: 'grid grid-cols-12',
                    children: [
                        {
                            id: 'active_users_table',
                            type: 'table',
                            layout: {
                                colSpan: { xs: 12, lg: 8 },
                                className: 'bg-white p-4 rounded-lg shadow',
                            },
                            props: {
                                columns: [
                                    { key: 'name', label: 'Name', type: 'text' },
                                    { key: 'status', label: 'Status', type: 'badge' },
                                    { key: 'lastActive', label: 'Last Active', type: 'date' },
                                ],
                                data: [
                                    { name: 'John Doe', status: 'Online', lastActive: '2024-01-20' },
                                    { name: 'Jane Smith', status: 'Away', lastActive: '2024-01-19' },
                                    { name: 'Bob Johnson', status: 'Offline', lastActive: '2024-01-18' },
                                ],
                                searchFields: ['name', 'status'],
                                itemName: 'users',
                            },
                        },
                        {
                            id: 'recent_activity_table',
                            type: 'table',
                            layout: {
                                colSpan: { xs: 12, lg: 4 },
                                className: 'bg-white p-4 rounded-lg shadow',
                            },
                            props: {
                                columns: [
                                    { key: 'action', label: 'Activity', type: 'text' },
                                    { key: 'time', label: 'Time', type: 'text' },
                                ],
                                data: [
                                    { action: 'User logged in', time: '2m ago' },
                                    { action: 'File uploaded', time: '5m ago' },
                                    { action: 'Report generated', time: '10m ago' },
                                    { action: 'Settings updated', time: '15m ago' },
                                ],
                                itemName: 'activities',
                            },
                        },
                    ],
                },
            },
            {
                id: 'bottom_table',
                type: 'table',
                layout: {
                    className: 'bg-white p-4 rounded-lg shadow',
                },
                props: {
                    columns: [
                        { key: 'id', label: 'Transaction ID', type: 'text' },
                        { key: 'amount', label: 'Amount', type: 'number' },
                        { key: 'type', label: 'Type', type: 'badge' },
                        { key: 'date', label: 'Date', type: 'date' },
                    ],
                    data: [
                        { id: 'TXN-001', amount: 1500, type: 'Credit', date: '2024-01-20' },
                        { id: 'TXN-002', amount: 2500, type: 'Debit', date: '2024-01-19' },
                        { id: 'TXN-003', amount: 3500, type: 'Credit', date: '2024-01-18' },
                    ],
                    searchFields: ['id', 'type'],
                    searchPlaceholder: 'Search transactions...',
                    itemName: 'transactions',
                },
            },
        ],
    },
};

// ============================================================================
// DEMO PAGE COMPONENT
// ============================================================================

export default function DynamicDashboardDemo() {
    const [activeTab, setActiveTab] = useState('simple');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [editableSchema, setEditableSchema] = useState('');
    const [schemaError, setSchemaError] = useState<string | null>(null);
    const [activeSchema, setActiveSchema] = useState<BaseComponentSchema>(SIMPLE_TABLE_SCHEMA);
    const [isRegistryInitialized, setIsRegistryInitialized] = useState(false);

    // Fetch component registry from backend
    const { data: registryData, isLoading: isLoadingRegistry, error: registryError } = useFetchComponentRegistry();

    // Set up component loader function (runs once on mount)
    useEffect(() => {
        const loader = async (fileName: string) => {
            const module = await import(`@/src/features/dynamic-components/${fileName}`);
            return module.default || module[fileName];
        };

        componentRegistry.setComponentLoader(loader);
    }, []);

    // Initialize registry from backend when data is available
    useEffect(() => {
        if (registryData && !isRegistryInitialized) {
            componentRegistry.initializeFromBackend(registryData.components)
                .then(() => {
                    setIsRegistryInitialized(true);
                    console.log('Component registry initialized from backend');
                })
                .catch((error) => {
                    console.error('Failed to initialize component registry:', error);
                    toast.error('Failed to load components');
                });
        }
    }, [registryData, isRegistryInitialized]);

    // Get base schema based on active tab
    const getBaseSchema = () => {
        switch (activeTab) {
            case 'simple':
                return SIMPLE_TABLE_SCHEMA;
            case 'nested':
                return NESTED_LAYOUT_SCHEMA;
            case 'complex':
                return COMPLEX_DASHBOARD_SCHEMA;
            default:
                return SIMPLE_TABLE_SCHEMA;
        }
    };

    // Update editable schema when tab changes
    useEffect(() => {
        const baseSchema = getBaseSchema();
        setActiveSchema(baseSchema);
        setEditableSchema(JSON.stringify(baseSchema, null, 2));
        setSchemaError(null);
    }, [activeTab]);

    // Handle JSON editing
    const handleSchemaEdit = (value: string) => {
        setEditableSchema(value);
    };

    // Validate and apply JSON changes
    const handleApplySchema = () => {
        try {
            const parsed = JSON.parse(editableSchema);

            // Validate schema structure
            if (!parsed.id || !parsed.type || !parsed.props) {
                setSchemaError('Invalid schema: missing required fields (id, type, props)');
                return;
            }

            setActiveSchema(parsed);
            setSchemaError(null);
            toast.success('Schema applied successfully');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Invalid JSON';
            setSchemaError(errorMessage);
            toast.error('Failed to parse JSON: ' + errorMessage);
        }
    };

    // Reset to original schema
    const handleResetSchema = () => {
        const baseSchema = getBaseSchema();
        setActiveSchema(baseSchema);
        setEditableSchema(JSON.stringify(baseSchema, null, 2));
        setSchemaError(null);
        toast.success('Schema reset to original');
    };

    // Copy schema to clipboard
    const handleCopySchema = async () => {
        try {
            await navigator.clipboard.writeText(editableSchema);
            toast.success('Schema copied to clipboard');
        } catch (error) {
            toast.error('Failed to copy to clipboard');
        }
    };

    // Show loading state while registry initializes
    if (isLoadingRegistry || !isRegistryInitialized) {
        return (
            <div className="h-screen flex items-center justify-center bg-muted/30">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">Loading component registry...</p>
                </div>
            </div>
        );
    }

    // Show error state if registry failed to load
    if (registryError) {
        return (
            <div className="h-screen flex items-center justify-center bg-muted/30">
                <div className="p-6 bg-red-50 border border-red-200 rounded-lg max-w-md">
                    <p className="text-red-800 font-medium mb-2">Failed to Load Component Registry</p>
                    <p className="text-red-600 text-sm">
                        {registryError instanceof Error ? registryError.message : 'Unknown error'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen flex bg-muted/30">
            {/* Main Content */}
            <div className="flex-1 flex flex-col p-6 gap-4 overflow-auto">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold mb-2">Dynamic Dashboard System</h1>
                        <p className="text-sm text-muted-foreground">
                            Schema-driven components rendered from JSON definitions. Edit the schema in real-time using the sidebar.
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="gap-2"
                    >
                        <Code2 className="h-4 w-4" />
                        {isSidebarOpen ? 'Hide' : 'Show'} Schema
                    </Button>
                </div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                    <TabsList>
                        <TabsTrigger value="simple">Simple Table</TabsTrigger>
                        <TabsTrigger value="nested">Nested Layouts</TabsTrigger>
                        <TabsTrigger value="complex">Complex Dashboard</TabsTrigger>
                    </TabsList>

                    {/* Simple Table Tab */}
                    <TabsContent value="simple" className="flex-1 mt-4">
                        <div className="space-y-3">
                            <h2 className="text-sm font-semibold text-muted-foreground">Basic Table with Search</h2>
                            <DynamicRenderer schema={activeSchema} />
                        </div>
                    </TabsContent>

                    {/* Nested Layouts Tab */}
                    <TabsContent value="nested" className="flex-1 mt-4">
                        <div className="space-y-3">
                            <h2 className="text-sm font-semibold text-muted-foreground">Responsive Grid Layout</h2>
                            <DynamicRenderer schema={activeSchema} />
                        </div>
                    </TabsContent>

                    {/* Complex Dashboard Tab */}
                    <TabsContent value="complex" className="flex-1 mt-4">
                        <div className="space-y-3">
                            <h2 className="text-sm font-semibold text-muted-foreground">Multi-Section Dashboard</h2>
                            <DynamicRenderer schema={activeSchema} />
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            {/* JSON Editor Sidebar */}
            {isSidebarOpen && (
                <div className="w-[500px] border-l bg-white flex flex-col shadow-lg">
                    {/* Sidebar Header */}
                    <div className="flex items-center justify-between p-4 border-b">
                        <h3 className="font-semibold text-base">Schema Editor</h3>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setIsSidebarOpen(false)}
                            className="h-8 w-8 p-0"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Sidebar Content */}
                    <div className="flex-1 flex flex-col p-4 gap-4 overflow-hidden">
                        {/* Action Buttons */}
                        <div className="flex gap-2">
                            <Button
                                variant="default"
                                size="sm"
                                onClick={handleApplySchema}
                                className="gap-2"
                            >
                                Apply Changes
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleResetSchema}
                                className="gap-2"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Reset
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleCopySchema}
                                className="gap-2"
                            >
                                <Copy className="h-3.5 w-3.5" />
                                Copy
                            </Button>
                        </div>

                        {/* Error Display */}
                        {schemaError && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                                <p className="text-xs text-red-800 font-medium">Validation Error</p>
                                <p className="text-xs text-red-600 mt-1">{schemaError}</p>
                            </div>
                        )}

                        {/* JSON Editor */}
                        <div className="flex-1 flex flex-col overflow-hidden">
                            <label className="text-xs font-medium text-muted-foreground mb-2">
                                Schema JSON
                            </label>
                            <textarea
                                value={editableSchema}
                                onChange={(e) => handleSchemaEdit(e.target.value)}
                                className="flex-1 w-full p-3 text-xs font-mono bg-muted/30 border border-input rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                                spellCheck={false}
                            />
                        </div>

                        {/* Helper Text */}
                        <div className="text-xs text-muted-foreground">
                            <p className="font-medium mb-1">Tips:</p>
                            <ul className="list-disc list-inside space-y-1 text-[11px]">
                                <li>Edit the JSON and click "Apply Changes"</li>
                                <li>Schema must have: id, type, and props</li>
                                <li>Use "Reset" to restore original schema</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

