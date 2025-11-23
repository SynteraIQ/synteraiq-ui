'use client';

/**
 * Dynamic Dashboard Demo Page
 * 
 * Showcases the schema-driven dynamic dashboard system with multiple examples.
 * Each tab demonstrates different capabilities and use cases.
 * Features an editable JSON sidebar for live schema editing.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from '@synteraiq/design-system';
import { DynamicRenderer, type BaseComponentSchema } from '@/src/features/platform/dynamic-components';
import { Code2, X, Copy, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import JsonView from '@uiw/react-json-view';
import { darkTheme } from '@uiw/react-json-view/dark';
import { lightTheme } from '@uiw/react-json-view/light';
import { useTheme } from 'next-themes';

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

/**
 * Example 4: Card Showcase
 * Demonstrates metric and insight cards with icons and progress indicators
 */
const CARD_SHOWCASE_SCHEMA: BaseComponentSchema = {
    id: 'card_showcase',
    type: 'layout',
    props: {
        direction: 'column',
        gap: '4',
        children: [
            {
                id: 'assistants_grid',
                type: 'layout',
                props: {
                    className: 'grid gap-3 grid-cols-1 md:grid-cols-3',
                    children: [
                        {
                            id: 'assistant_capex',
                            type: 'card',
                            props: {
                                variant: 'metric',
                                title: 'AI CapEx Assistant',
                                icon: {
                                    type: 'playbook',
                                    name: 'trending-up',
                                    color: '#2563eb',
                                    backgroundColor: 'rgba(37, 99, 235, 0.12)',
                                },
                                borderColor: 'rgba(37, 99, 235, 0.25)',
                                metrics: [
                                    { label: 'Proposals', value: 12 },
                                    { label: 'Pending', value: 3, valueColor: '#d97706' },
                                ],
                            },
                        },
                        {
                            id: 'assistant_field',
                            type: 'card',
                            props: {
                                variant: 'metric',
                                title: 'AI Field Engineer',
                                icon: {
                                    type: 'playbook',
                                    name: 'map-pin',
                                    color: '#f59e0b',
                                    backgroundColor: 'rgba(245, 158, 11, 0.12)',
                                },
                                borderColor: 'rgba(245, 158, 11, 0.25)',
                                metrics: [
                                    { label: 'Projects', value: 8 },
                                    { label: 'Documents', value: 47 },
                                ],
                            },
                        },
                        {
                            id: 'assistant_knowledge',
                            type: 'card',
                            props: {
                                variant: 'metric',
                                title: 'AI Governed Knowledge',
                                icon: {
                                    type: 'playbook',
                                    name: 'book-open',
                                    color: '#6366f1',
                                    backgroundColor: 'rgba(99, 102, 241, 0.12)',
                                },
                                borderColor: 'rgba(99, 102, 241, 0.25)',
                                metrics: [
                                    { label: 'Documents', value: 156 },
                                    { label: 'Queries', value: 342 },
                                ],
                            },
                        },
                    ],
                },
            },
            {
                id: 'insights_grid',
                type: 'layout',
                props: {
                    className: 'grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
                    children: [
                        {
                            id: 'insight_budget',
                            type: 'card',
                            props: {
                                variant: 'insight',
                                title: 'Budget Utilization',
                                description: 'Q3 CapEx budget at 73% utilization',
                                icon: {
                                    type: 'lucide',
                                    name: 'BarChart3',
                                    color: '#2563eb',
                                    backgroundColor: 'rgba(37, 99, 235, 0.12)',
                                },
                                progress: {
                                    percentage: 73,
                                    color: '#2563eb',
                                    label: '73%',
                                },
                            },
                        },
                        {
                            id: 'insight_approval',
                            type: 'card',
                            props: {
                                variant: 'insight',
                                title: 'Approval Bottleneck',
                                description: '2 proposals delayed at GM approval',
                                icon: {
                                    type: 'lucide',
                                    name: 'Clock4',
                                    color: '#d97706',
                                    backgroundColor: 'rgba(217, 119, 6, 0.12)',
                                },
                            },
                        },
                        {
                            id: 'insight_recommended',
                            type: 'card',
                            props: {
                                variant: 'insight',
                                title: 'Recommended Actions',
                                description: '3 proposals ready for bulk approval',
                                icon: {
                                    type: 'lucide',
                                    name: 'CheckCircle2',
                                    color: '#22c55e',
                                    backgroundColor: 'rgba(34, 197, 94, 0.12)',
                                },
                            },
                        },
                        {
                            id: 'insight_trends',
                            type: 'card',
                            props: {
                                variant: 'insight',
                                title: 'Proposal Trends',
                                description: '23% increase in submissions this month',
                                icon: {
                                    type: 'lucide',
                                    name: 'TrendingUp',
                                    color: '#a855f7',
                                    backgroundColor: 'rgba(168, 85, 247, 0.12)',
                                },
                            },
                        },
                        {
                            id: 'insight_cross_util',
                            type: 'card',
                            props: {
                                variant: 'insight',
                                title: 'Cross-Utilization',
                                description: '₹4.2L available for internal transfers',
                                icon: {
                                    type: 'lucide',
                                    name: 'Repeat',
                                    color: '#f97316',
                                    backgroundColor: 'rgba(249, 115, 22, 0.12)',
                                },
                            },
                        },
                        {
                            id: 'insight_compliance',
                            type: 'card',
                            props: {
                                variant: 'insight',
                                title: 'Compliance Status',
                                description: 'All workflows meeting SLA targets',
                                icon: {
                                    type: 'lucide',
                                    name: 'ShieldCheck',
                                    color: '#10b981',
                                    backgroundColor: 'rgba(16, 185, 129, 0.12)',
                                },
                            },
                        },
                    ],
                },
            },
        ],
    },
};

/**
 * Example 5: Charts Showcase
 * Demonstrates Chart.js based visualizations
 */
const CHARTS_SHOWCASE_SCHEMA: BaseComponentSchema = {
    id: 'charts_showcase',
    type: 'layout',
    props: {
        direction: 'column',
        gap: '4',
        children: [
            {
                id: 'charts_grid_primary',
                type: 'layout',
                props: {
                    className: 'grid gap-4 grid-cols-1 lg:grid-cols-2',
                    children: [
                        {
                            id: 'line_chart_budget',
                            type: 'chart',
                            props: {
                                type: 'line',
                                title: 'Monthly Budget Utilization',
                                description: 'Running view of CapEx utilization versus target',
                                height: 320,
                                data: {
                                    labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
                                    datasets: [
                                        {
                                            label: 'Actual',
                                            data: [45, 52, 58, 63, 68, 72, 75],
                                            tension: 0.4,
                                            borderColor: '#2563eb',
                                            backgroundColor: 'rgba(37, 99, 235, 0.2)',
                                            fill: true,
                                        },
                                        {
                                            label: 'Target',
                                            data: [40, 48, 55, 60, 66, 70, 74],
                                            borderColor: '#94a3b8',
                                            borderDash: [6, 6],
                                            backgroundColor: 'transparent',
                                        },
                                    ],
                                },
                                options: {
                                    plugins: {
                                        legend: {
                                            position: 'bottom',
                                        },
                                    },
                                    scales: {
                                        y: {
                                            ticks: {
                                                callback: (value: unknown) => `${value}%`,
                                            },
                                            min: 0,
                                            max: 100,
                                        },
                                    },
                                },
                            },
                        },
                        {
                            id: 'bar_chart_approvals',
                            type: 'chart',
                            props: {
                                type: 'bar',
                                title: 'Approvals by Stage',
                                description: 'Volume of workflows across approval stages',
                                height: 320,
                                data: {
                                    labels: ['Initiated', 'Manager', 'GM', 'Finance', 'CFO'],
                                    datasets: [
                                        {
                                            label: 'Proposals',
                                            data: [42, 37, 29, 21, 18],
                                            backgroundColor: ['#2563eb', '#38bdf8', '#a855f7', '#d97706', '#22c55e'],
                                            borderRadius: 6,
                                        },
                                    ],
                                },
                                options: {
                                    plugins: {
                                        legend: {
                                            display: false,
                                        },
                                    },
                                    scales: {
                                        y: {
                                            beginAtZero: true,
                                        },
                                    },
                                },
                            },
                        },
                    ],
                },
            },
            {
                id: 'charts_grid_secondary',
                type: 'layout',
                props: {
                    className: 'grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
                    children: [
                        {
                            id: 'doughnut_chart_allocation',
                            type: 'chart',
                            props: {
                                type: 'doughnut',
                                title: 'Budget Allocation',
                                height: 260,
                                data: {
                                    labels: ['Infrastructure', 'Automation', 'Field Ops', 'R&D'],
                                    datasets: [
                                        {
                                            data: [32, 25, 21, 22],
                                            backgroundColor: ['#2563eb', '#22c55e', '#f97316', '#a855f7'],
                                            borderWidth: 0,
                                        },
                                    ],
                                },
                                options: {
                                    plugins: {
                                        legend: {
                                            position: 'bottom',
                                        },
                                    },
                                },
                            },
                        },
                        {
                            id: 'radar_chart_risk',
                            type: 'chart',
                            props: {
                                type: 'radar',
                                title: 'Risk Exposure',
                                height: 260,
                                data: {
                                    labels: ['CapEx', 'Compliance', 'Vendors', 'Operations', 'Security'],
                                    datasets: [
                                        {
                                            label: 'Current',
                                            data: [48, 32, 41, 36, 52],
                                            backgroundColor: 'rgba(168, 85, 247, 0.25)',
                                            borderColor: '#a855f7',
                                            pointBackgroundColor: '#a855f7',
                                        },
                                    ],
                                },
                                options: {
                                    scales: {
                                        r: {
                                            ticks: {
                                                display: false,
                                            },
                                        },
                                    },
                                    plugins: {
                                        legend: {
                                            display: false,
                                        },
                                    },
                                },
                            },
                        },
                        {
                            id: 'pie_chart_status',
                            type: 'chart',
                            props: {
                                type: 'pie',
                                title: 'Workflow Status Mix',
                                height: 260,
                                data: {
                                    labels: ['On Track', 'At Risk', 'Delayed'],
                                    datasets: [
                                        {
                                            data: [58, 24, 18],
                                            backgroundColor: ['#22c55e', '#f97316', '#ef4444'],
                                            borderWidth: 0,
                                        },
                                    ],
                                },
                                options: {
                                    plugins: {
                                        legend: {
                                            position: 'bottom',
                                        },
                                    },
                                },
                            },
                        },
                    ],
                },
            },
        ],
    },
};

/**
 * Example 6: Proposal Workflow Details
 * Demonstrates the ProposalDetails component with a proposal ID
 * The component fetches the proposal data from the API
 */
const PROPOSAL_WORKFLOW_SCHEMA: BaseComponentSchema = {
    id: 'proposal_workflow_details',
    type: 'proposal-details',
    props: {
        proposalId: "8e0cfd9c-bcae-4416-8a8f-29405f29892c"
    },
};

/**
 * Example 7: Department Budget Summary
 * Demonstrates the department-budget-summary component with sample data
 */
const DEPARTMENT_BUDGET_SCHEMA: BaseComponentSchema = {
    id: 'department_budget_summary',
    type: 'department-budget-summary',
    props: {
        data: [
            {
                department_name: 'S & V',
                total_budget: 5024000000,
                total_budget_display: '₹502.40 Cr',
                allocated_amount: 0,
                allocated_display: '₹0.00',
                reserved: 0,
                reserved_display: '₹0.00',
                available_budget: 5024000000,
                available_display: '₹502.40 Cr',
                allocation_count: 2,
            },
            {
                department_name: 'FMS',
                total_budget: 2500000000,
                total_budget_display: '₹250.00 Cr',
                allocated_amount: 0,
                allocated_display: '₹0.00',
                reserved: 0,
                reserved_display: '₹0.00',
                available_budget: 2500000000,
                available_display: '₹250.00 Cr',
                allocation_count: 1,
            },
            {
                department_name: 'Non-Aero',
                total_budget: 1700000000,
                total_budget_display: '₹170.00 Cr',
                allocated_amount: 0,
                allocated_display: '₹0.00',
                reserved: 0,
                reserved_display: '₹0.00',
                available_budget: 1700000000,
                available_display: '₹170.00 Cr',
                allocation_count: 1,
            },
            {
                department_name: 'CEO Office',
                total_budget: 1000000000,
                total_budget_display: '₹100.00 Cr',
                allocated_amount: 0,
                allocated_display: '₹0.00',
                reserved: 0,
                reserved_display: '₹0.00',
                available_budget: 1000000000,
                available_display: '₹100.00 Cr',
                allocation_count: 2,
            },
            {
                department_name: 'IT',
                total_budget: 631000000,
                total_budget_display: '₹63.10 Cr',
                allocated_amount: 0,
                allocated_display: '₹0.00',
                reserved: 0,
                reserved_display: '₹0.00',
                available_budget: 631000000,
                available_display: '₹63.10 Cr',
                allocation_count: 1,
            },
        ],
        totals: {
            total_budget: 10855147000,
            total_allocated: 0,
            total_reserved: 0,
            total_available: 10855147000,
            currency: 'INR',
        },
    },
};

/**
 * Example 8: Department Budget Summary - Empty State
 * Demonstrates the component with no data
 */
const DEPARTMENT_BUDGET_EMPTY_SCHEMA: BaseComponentSchema = {
    id: 'department_budget_empty',
    type: 'department-budget-summary',
    props: {
        data: [],
        totals: {
            total_budget: 0,
            total_allocated: 0,
            total_reserved: 0,
            total_available: 0,
            currency: 'INR',
        },
    },
};

/**
 * Example 9: Department Budget Summary - Loading State
 * Demonstrates the status metadata for loading skeletons
 */
const DEPARTMENT_BUDGET_LOADING_SCHEMA: BaseComponentSchema = {
    id: 'department_budget_loading',
    type: 'department-budget-summary',
    status: {
        state: 'loading',
    },
    props: {
        data: [],
        totals: null,
    },
};

/**
 * Example 10: Department Budget Summary - Error State
 * Demonstrates the status metadata for error messages
 */
const DEPARTMENT_BUDGET_ERROR_SCHEMA: BaseComponentSchema = {
    id: 'department_budget_error',
    type: 'department-budget-summary',
    status: {
        state: 'error',
        message: 'Failed to load budget data. Please try again later.',
    },
    props: {
        data: [],
        totals: null,
    },
};

const resolveBaseSchema = (tab: string): BaseComponentSchema => {
    switch (tab) {
        case 'simple':
            return SIMPLE_TABLE_SCHEMA;
        case 'nested':
            return NESTED_LAYOUT_SCHEMA;
        case 'complex':
            return COMPLEX_DASHBOARD_SCHEMA;
        case 'cards':
            return CARD_SHOWCASE_SCHEMA;
        case 'charts':
            return CHARTS_SHOWCASE_SCHEMA;
        case 'proposal-workflow':
            return PROPOSAL_WORKFLOW_SCHEMA;
        case 'budget-summary':
            return DEPARTMENT_BUDGET_SCHEMA;
        case 'budget-empty':
            return DEPARTMENT_BUDGET_EMPTY_SCHEMA;
        case 'budget-loading':
            return DEPARTMENT_BUDGET_LOADING_SCHEMA;
        case 'budget-error':
            return DEPARTMENT_BUDGET_ERROR_SCHEMA;
        default:
            return SIMPLE_TABLE_SCHEMA;
    }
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
    const [schemaMode, setSchemaMode] = useState<'edit' | 'view'>('edit');
    const { theme } = useTheme();
    const jsonTheme = theme === 'dark' ? darkTheme : lightTheme;

    const { parsedSchema, parseError } = useMemo(() => {
        try {
            const parsed = JSON.parse(editableSchema);
            return { parsedSchema: parsed, parseError: null };
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Invalid JSON';
            return { parsedSchema: null, parseError: message };
        }
    }, [editableSchema]);

    const isViewMode = schemaMode === 'view';

    // Update editable schema when tab changes
    useEffect(() => {
        const baseSchema = resolveBaseSchema(activeTab);
        setActiveSchema(baseSchema);
        setEditableSchema(JSON.stringify(baseSchema, null, 2));
        setSchemaError(null);
        setSchemaMode('edit');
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
        const baseSchema = resolveBaseSchema(activeTab);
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
        } catch (copyError) {
            console.error('Failed to copy schema to clipboard:', copyError);
            toast.error('Failed to copy to clipboard');
        }
    };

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

                {/* IQPanel chat overlay guidance */}
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border bg-card p-4 space-y-2">
                        <h2 className="text-sm font-semibold text-foreground">Embedded Ask AI overlay</h2>
                        <p className="text-xs text-muted-foreground">
                            Chat lives inside the IQPanel. We never open a new browser window; instead we take over the panel and hide secondary chrome.
                        </p>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-muted-foreground">
                            <li><code>packages/design-system/components/iq/iq-panel/components/IQPanelMain.tsx</code> renders the floating “Ask AI” CTA and swaps the panel body when <code>isShowingChat</code> flips.</li>
                            <li><code>IqPanelProvider</code> persists sidebar state and automatically hides both left/right sidebars whenever chat is open, restoring them afterward.</li>
                            <li><code>apps/admin/app/[slug]/playbooks/[playbookSlug]/components/PlaybookIQPanelView.tsx</code> now hides the Playbook submenu when chat overlay is active so users stay focused.</li>
                            <li>The overlay includes a collapsible left drawer for recent chats so history stays visible without adding global navigation.</li>
                            <li>Context-aware suggestion chips now live above the input, and the typeahead dropdown offers prompts like “budget summary” as you type.</li>
                            <li>Each chat bubble has a Quote action that drops the selected text into the compose box so follow-up questions stay contextual.</li>
                            <li>Chat closes via the inline Back button; no modals or separate pages required.</li>
                        </ul>
                    </div>
                    <div className="rounded-lg border bg-card p-4 space-y-2">
                        <h2 className="text-sm font-semibold text-foreground">UX checklist</h2>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-muted-foreground">
                            <li>Surface Ask AI from the primary panel (button, quick actions, or contextual helpers) instead of a floating window.</li>
                            <li>Hide navigation, filters, and split panes on entry; restore exactly what the user had open when they exit chat.</li>
                            <li>Allow quick context injection (e.g., “Ask about this proposal”) by calling <code>handleActionExecution</code> so chat opens with the overlay already visible.</li>
                            <li>Use the history drawer for quick context switching—keep at least one default conversation so “New chat” always starts fresh.</li>
                            <li>Suggestion chips should reflect the current playbook (e.g., proposals vs approvals) and typeahead results should send/fill the prompt instantly.</li>
                            <li>Quoted snippets should render above the input with a dismiss action; sending the message automatically includes a Markdown blockquote.</li>
                            <li>Keep the input bar sticky within the overlay so long conversations still feel grounded in the current page.</li>
                        </ul>
                    </div>
                </div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                    <TabsList className="flex-wrap">
                        <TabsTrigger value="simple">Simple Table</TabsTrigger>
                        <TabsTrigger value="nested">Nested Layouts</TabsTrigger>
                        <TabsTrigger value="complex">Complex Dashboard</TabsTrigger>
                        <TabsTrigger value="cards">Card Showcase</TabsTrigger>
                        <TabsTrigger value="forms">Dynamic Forms</TabsTrigger>
                        <TabsTrigger value="charts">Charts Showcase</TabsTrigger>
                        <TabsTrigger value="proposal-workflow">Proposal Workflow</TabsTrigger>
                        <TabsTrigger value="budget-summary">Budget Summary</TabsTrigger>
                        <TabsTrigger value="budget-empty">Budget Empty</TabsTrigger>
                        <TabsTrigger value="budget-loading">Budget Loading</TabsTrigger>
                        <TabsTrigger value="budget-error">Budget Error</TabsTrigger>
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

                    {/* Card Showcase Tab */}
                    <TabsContent value="cards" className="flex-1 mt-4">
                        <div className="space-y-3">
                            <h2 className="text-sm font-semibold text-muted-foreground">Metric & Insight Cards</h2>
                            <DynamicRenderer schema={activeSchema} />
                        </div>
                    </TabsContent>

                    {/* Dynamic Forms Tab */}
                    <TabsContent value="forms" className="flex-1 mt-4">
                        <div className="space-y-3">
                            <h2 className="text-sm font-semibold text-muted-foreground">Schema-Driven Forms</h2>
                            <DynamicRenderer schema={activeSchema} />
                        </div>
                    </TabsContent>

                    {/* Charts Showcase Tab */}
                    <TabsContent value="charts" className="flex-1 mt-4">
                        <div className="space-y-3">
                            <h2 className="text-sm font-semibold text-muted-foreground">Chart.js Visualizations</h2>
                            <DynamicRenderer schema={activeSchema} />
                        </div>
                    </TabsContent>

                    {/* Proposal Workflow Tab */}
                    <TabsContent value="proposal-workflow" className="flex-1 mt-4">
                        <div className="space-y-3">
                            <h2 className="text-sm font-semibold text-muted-foreground">Proposal Workflow Details</h2>
                            <DynamicRenderer schema={activeSchema} />
                        </div>
                    </TabsContent>

                    {/* Budget Summary Tab */}
                    <TabsContent value="budget-summary" className="flex-1 mt-4">
                        <div className="space-y-3">
                            <h2 className="text-sm font-semibold text-muted-foreground">Department Budget Summary</h2>
                            <DynamicRenderer schema={activeSchema} />
                        </div>
                    </TabsContent>

                    {/* Budget Empty Tab */}
                    <TabsContent value="budget-empty" className="flex-1 mt-4">
                        <div className="space-y-3">
                            <h2 className="text-sm font-semibold text-muted-foreground">Budget Summary - Empty State</h2>
                            <DynamicRenderer schema={activeSchema} />
                        </div>
                    </TabsContent>

                    {/* Budget Loading Tab */}
                    <TabsContent value="budget-loading" className="flex-1 mt-4">
                        <div className="space-y-3">
                            <h2 className="text-sm font-semibold text-muted-foreground">Budget Summary - Loading State</h2>
                            <DynamicRenderer schema={activeSchema} />
                        </div>
                    </TabsContent>

                    {/* Budget Error Tab */}
                    <TabsContent value="budget-error" className="flex-1 mt-4">
                        <div className="space-y-3">
                            <h2 className="text-sm font-semibold text-muted-foreground">Budget Summary - Error State</h2>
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
                        <div className="flex items-center justify-between">
                            <div className="inline-flex rounded-md border border-border overflow-hidden">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={schemaMode === 'edit' ? 'default' : 'outline'}
                                    className="rounded-none"
                                    onClick={() => setSchemaMode('edit')}
                                >
                                    Edit JSON
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={schemaMode === 'view' ? 'default' : 'outline'}
                                    className="rounded-none"
                                    onClick={() => setSchemaMode('view')}
                                >
                                    View JSON
                                </Button>
                            </div>
                        </div>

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
                        {(schemaError || (isViewMode && parseError)) && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                                <p className="text-xs text-red-800 font-medium">
                                    {schemaError ? 'Validation Error' : 'JSON Parse Error'}
                                </p>
                                <p className="text-xs text-red-600 mt-1">{schemaError ?? parseError}</p>
                            </div>
                        )}

                        {/* JSON Editor */}
                        <div className="flex-1 flex flex-col overflow-hidden">
                            <label className="text-xs font-medium text-muted-foreground mb-2">
                                Schema JSON
                            </label>
                            {isViewMode ? (
                                <div className="flex-1 min-h-0 overflow-auto border border-input rounded-md bg-muted/30 p-2">
                                    {parsedSchema ? (
                                        <JsonView
                                            value={parsedSchema}
                                            style={jsonTheme}
                                            displayDataTypes={false}
                                            enableClipboard={false}
                                        />
                                    ) : (
                                        <div className="text-xs text-muted-foreground italic">
                                            Unable to render JSON. Switch to edit mode to correct the syntax.
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <textarea
                                    value={editableSchema}
                                    onChange={(e) => handleSchemaEdit(e.target.value)}
                                    className="flex-1 w-full p-3 text-xs font-mono bg-muted/30 border border-input rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                                    spellCheck={false}
                                />
                            )}
                        </div>

                        {/* Helper Text */}
                        <div className="text-xs text-muted-foreground">
                            <p className="font-medium mb-1">Tips:</p>
                            <ul className="list-disc list-inside space-y-1 text-[11px]">
                                <li>Edit the JSON and click Apply Changes</li>
                                <li>Schema must have: id, type, and props</li>
                                <li>Use Reset to restore the original schema</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

