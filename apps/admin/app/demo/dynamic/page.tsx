'use client';

/**
 * Dynamic Dashboard Demo Page
 * 
 * Showcases the schema-driven dynamic dashboard system with multiple examples.
 * Each tab demonstrates different capabilities and use cases.
 */

import React, { useState } from 'react';
import { DynamicRenderer, BaseComponentSchema } from '@synteraiq/design-system';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@synteraiq/design-system';
import { toast } from 'sonner';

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

    // Get schema based on active tab
    const getCurrentSchema = () => {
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

    return (
        <div className="h-screen flex flex-col p-6 gap-4 bg-muted/30">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold mb-2">Dynamic Dashboard System</h1>
                <p className="text-sm text-muted-foreground">
                    Schema-driven components rendered from JSON definitions. Click any table row to see event handling.
                </p>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                <TabsList>
                    <TabsTrigger value="simple">Simple Table</TabsTrigger>
                    <TabsTrigger value="nested">Nested Layouts</TabsTrigger>
                    <TabsTrigger value="complex">Complex Dashboard</TabsTrigger>
                    <TabsTrigger value="schema">View Schema</TabsTrigger>
                </TabsList>

                {/* Simple Table Tab */}
                <TabsContent value="simple" className="flex-1 mt-4">
                    <div className="h-full bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4">Basic Table with Search</h2>
                        <DynamicRenderer schema={getCurrentSchema()} />
                    </div>
                </TabsContent>

                {/* Nested Layouts Tab */}
                <TabsContent value="nested" className="flex-1 mt-4">
                    <div>
                        <h2 className="text-lg font-semibold mb-4">Responsive Grid Layout</h2>
                        <DynamicRenderer schema={getCurrentSchema()} />
                    </div>
                </TabsContent>

                {/* Complex Dashboard Tab */}
                <TabsContent value="complex" className="flex-1 mt-4">
                    <div className="h-full">
                        <h2 className="text-lg font-semibold mb-4">Multi-Section Dashboard</h2>
                        <DynamicRenderer schema={getCurrentSchema()} />
                    </div>
                </TabsContent>

                {/* Schema View Tab */}
                <TabsContent value="schema" className="flex-1 mt-4">
                    <div className="h-full bg-white rounded-lg shadow p-6 overflow-auto">
                        <h2 className="text-lg font-semibold mb-4">Current Schema (JSON)</h2>
                        <pre className="text-xs bg-muted p-4 rounded overflow-auto">
                            {JSON.stringify(getCurrentSchema(), null, 2)}
                        </pre>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}

