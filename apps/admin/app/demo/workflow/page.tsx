'use client';
import { useState } from 'react';
import { getSchemaForWorkflowType } from '@/src/features/shared/workflow-builder/config/workflow-schemas';
import { WorkflowBuilder } from '@/src/features/shared/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@synteraiq/design-system';
import type { Node, Edge } from '@xyflow/react';

/**
 * Demo workflow template with trigger → group (3 parallel approvals) → email
 */
const DEMO_WORKFLOW_TEMPLATE: { nodes: Node[]; edges: Edge[] } = {
    nodes: [
        {
            id: "eventsTrigger-1762194779707-k6l2u",
            type: "eventsTrigger",
            position: { x: 550, y: 50 },
            data: {
                nodeType: "eventsTrigger",
                label: "Events Trigger",
                entity: "proposal",
                proposalEvent: "submit"
            },
            style: {
                width: 300,
                height: 120
            },
            draggable: false,
            connectable: true,
            selectable: true,
            deletable: true,
            focusable: true,
        },
        {
            id: "group-1762194793266-7sm8j",
            type: "group",
            position: { x: 50, y: 270 },
            data: {
                nodeType: "group",
                label: "Approvals"
            },
            style: {
                width: 1300,
                height: 384
            },
            draggable: false,
            connectable: true,
            selectable: false,
            deletable: true,
            focusable: false,
        },
        {
            id: "approval-1762194795700-vnxpc",
            type: "approval",
            position: { x: 100, y: 164 },
            data: {
                nodeType: "approval",
                label: "Department Head",
                approvalType: "any",
                approverSelection: "roles",
                approverRoles: [{ id: 'dept-head', name: 'Department Head' }],
                approverUsers: []
            },
            parentId: "group-1762194793266-7sm8j",
            draggable: false,
            connectable: true,
            selectable: true,
            deletable: true,
            focusable: true,
        },
        {
            id: "approval-1762194798163-l298t",
            type: "approval",
            position: { x: 500, y: 164 },
            data: {
                nodeType: "approval",
                label: "Finance Manager",
                approvalType: "any",
                approverSelection: "roles",
                approverRoles: [{ id: 'finance-mgr', name: 'Finance Manager' }],
                approverUsers: []
            },
            parentId: "group-1762194793266-7sm8j",
            draggable: false,
            connectable: true,
            selectable: true,
            deletable: true,
            focusable: true,
        },
        {
            id: "approval-1762194802091-ivqxz",
            type: "approval",
            position: { x: 900, y: 164 },
            data: {
                nodeType: "approval",
                label: "CFO",
                approvalType: "any",
                approverSelection: "roles",
                approverRoles: [{ id: 'cfo', name: 'Chief Financial Officer' }],
                approverUsers: []
            },
            parentId: "group-1762194793266-7sm8j",
            draggable: false,
            connectable: true,
            selectable: true,
            deletable: true,
            focusable: true,
        },
        {
            id: "emailNotification-1762194813004-f67qo",
            type: "emailNotification",
            position: { x: 550, y: 754 },
            data: {
                nodeType: "emailNotification",
                label: "Send Approval Confirmation"
            },
            style: {
                width: 300,
                height: 120
            },
            draggable: false,
            connectable: true,
            selectable: true,
            deletable: true,
            focusable: true,
        }
    ],
    edges: [
        {
            id: "e-eventsTrigger-1762194779707-k6l2u-eventsTrigger-source-group-1762194793266-7sm8j",
            source: "eventsTrigger-1762194779707-k6l2u",
            sourceHandle: "eventsTrigger-source",
            target: "group-1762194793266-7sm8j",
            targetHandle: "group-target",
            type: "buttonEdge"
        },
        {
            id: "e-group-1762194793266-7sm8j-group-source-emailNotification-1762194813004-f67qo",
            source: "group-1762194793266-7sm8j",
            sourceHandle: "group-source",
            target: "emailNotification-1762194813004-f67qo",
            targetHandle: "emailNotification-target",
            type: "buttonEdge"
        }
    ]
};

/**
 * Demo Workflow Page with Execution Examples
 * 
 * Demonstrates different workflow execution states:
 * - Builder Mode: Design workflows without execution data
 * - Example 1: All steps approved and completed
 * - Example 2: Approvals complete, email pending
 * - Example 3: Mixed states (approved, paused, rejected)
 */
export default function WorkflowPage() {
    const [activeTab, setActiveTab] = useState('builder');
    
    // Get workflow schema config
    const schemaConfig = getSchemaForWorkflowType('capex');

    // Determine workflow ID based on active tab
    const getWorkflowId = (tab: string) => {
        switch (tab) {
            case 'all-approved':
                return 'demo-all-approved';
            case 'partial':
                return 'demo-partial';
            case 'mixed':
                return 'demo-mixed';
            default:
                return undefined;
        }
    };

    const workflowId = getWorkflowId(activeTab);
    const isRunning = activeTab !== 'builder';

    return (
        <div className="h-screen flex flex-col p-4 gap-4">
            <div>
                <h1 className="text-2xl font-bold mb-2">Workflow Builder Demo</h1>
                <p className="text-sm text-muted-foreground">
                    Explore different workflow execution states and builder capabilities
                </p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                <TabsList>
                    <TabsTrigger value="builder">Builder Mode</TabsTrigger>
                    <TabsTrigger value="all-approved">Example 1: All Approved</TabsTrigger>
                    <TabsTrigger value="partial">Example 2: Partial Complete</TabsTrigger>
                    <TabsTrigger value="mixed">Example 3: Mixed States</TabsTrigger>
                </TabsList>
                
                <TabsContent value={activeTab} className="flex-1 mt-4">
                    <div className="h-full">
                        <WorkflowBuilder
                            workflowSchemaConfig={schemaConfig}
                            template={DEMO_WORKFLOW_TEMPLATE}
                            runningWorkflowId={workflowId}
                            isRunning={isRunning}
                        />
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
