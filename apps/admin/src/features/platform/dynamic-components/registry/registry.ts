/**
 * Dynamic Component Registry
 *
 * Central registry for managing dynamic component mappings with static imports.
 * Provides type-safe component lookup and JSON Schema validation.
 */

import { ComponentRegistry, ComponentRegistryEntry } from '../types/registry.types';
// Platform components
import {
  DynamicTable,
  DynamicLayout,
  DynamicCard,
  DynamicChart,
  DynamicTableCard,
  UsersTable,
  RolesTable,
  DepartmentsTable,
  AuditEventsTimeline,
} from '../components';
// CapEx playbook components
import {
  DepartmentBudgetSummary,
  AOPProjectStatusSummary,
  ProposalsTable,
  ProposalDetails,
  ProposalDetailsCard,
  ProposalFullDetails,
  FormProposal,
  ApprovalWorkflowSteps,
  FormApprovalReason,
  BudgetHealthDashboard,
  FiscalYearComparison,
  TopConsumersChart,
  CategoryDistributionChart,
} from '@/src/features/playbooks/capex/dynamic-components';

/**
 * Minimal JSON schema representation for component props.
 * This keeps the design system agnostic of specific validation libraries.
 */
export type ComponentPropsSchema = Record<string, unknown>;

/**
 * Component definition with metadata and props schema.
 */
export interface DynamicComponentDefinition {
  type: string;
  fileName: string;
  displayName: string;
  description?: string;
  propsSchema: ComponentPropsSchema;
}

/**
 * Static registry entries exported for host applications.
 * Host apps can use this dataset to display available components or bootstrap registries.
 */
export const dynamicComponentRegistry: DynamicComponentDefinition[] = [
  {
    type: 'table',
    fileName: 'DynamicTable',
    displayName: 'Data Table',
    description: 'Schema-driven table with search and column types',
    propsSchema: {
      type: 'object',
      required: ['columns', 'data'],
      properties: {
        columns: {
          type: 'array',
          items: {
            type: 'object',
            required: ['key', 'label'],
            properties: {
              key: { type: 'string' },
              label: { type: 'string' },
              type: {
                type: 'string',
                enum: ['text', 'number', 'date', 'badge', 'custom'],
              },
              sortable: { type: 'boolean' },
              className: { type: 'string' },
            },
          },
        },
        data: {
          type: 'array',
          items: { type: 'object' },
        },
        searchFields: {
          type: 'array',
          items: { type: 'string' },
        },
        searchPlaceholder: { type: 'string' },
        emptyMessage: { type: 'string' },
        itemName: { type: 'string' },
        className: { type: 'string' },
      },
    },
  },
  {
    type: 'proposals-table',
    fileName: 'ProposalsTable',
    displayName: 'Proposals Table',
    description: 'Read-only proposals table with amount, status, and requester details',
    propsSchema: {
      type: 'object',
      required: ['data'],
      additionalProperties: true,
      properties: {
        data: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: true,
          },
        },
        actions: {
          anyOf: [
            {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            {
              type: 'null',
            },
          ],
        },
      },
    },
  },
  {
    type: 'layout',
    fileName: 'DynamicLayout',
    displayName: 'Layout Container',
    description: 'Grid-based layout for organizing child components',
    propsSchema: {
      type: 'object',
      properties: {
        children: {
          type: 'array',
          items: { type: 'object' },
        },
        direction: {
          type: 'string',
          enum: ['row', 'column'],
        },
        gap: { type: 'string' },
        className: { type: 'string' },
      },
    },
  },
  {
    type: 'card',
    fileName: 'DynamicCard',
    displayName: 'Insight Card',
    description: 'Cards for AI assistants and insights',
    propsSchema: {
      type: 'object',
      required: ['title'],
      properties: {
        variant: {
          type: 'string',
          enum: ['metric', 'insight'],
        },
        title: { type: 'string' },
        description: { type: 'string' },
        icon: {
          type: 'object',
          required: ['name'],
          properties: {
            type: {
              type: 'string',
              enum: ['lucide', 'playbook'],
            },
            name: { type: 'string' },
            color: { type: 'string' },
            backgroundColor: { type: 'string' },
          },
        },
        metrics: {
          type: 'array',
          items: {
            type: 'object',
            required: ['label', 'value'],
            properties: {
              label: { type: 'string' },
              value: {
                anyOf: [{ type: 'string' }, { type: 'number' }],
              },
              valueColor: { type: 'string' },
            },
          },
        },
        value: {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
        valueColor: { type: 'string' },
        progress: {
          type: 'object',
          required: ['percentage'],
          properties: {
            percentage: {
              type: 'number',
              minimum: 0,
              maximum: 100,
            },
            color: { type: 'string' },
            label: { type: 'string' },
            trackColor: { type: 'string' },
          },
        },
        borderColor: { type: 'string' },
        className: { type: 'string' },
        hoverable: { type: 'boolean' },
        interactive: { type: 'boolean' },
      },
    },
  },
  {
    type: 'chart',
    fileName: 'DynamicChart',
    displayName: 'Chart',
    description: 'Chart.js powered visualizations',
    propsSchema: {
      type: 'object',
      required: ['type', 'data'],
      properties: {
        type: {
          type: 'string',
          enum: ['line', 'bar', 'doughnut', 'pie', 'radar', 'polarArea'],
        },
        data: { type: 'object' },
        options: { type: 'object' },
        height: { type: 'number' },
        width: { type: 'number' },
        className: { type: 'string' },
        title: { type: 'string' },
        description: { type: 'string' },
      },
    },
  },
  {
    type: 'department-budget-summary',
    fileName: 'DepartmentBudgetSummary',
    displayName: 'Department Budget Summary',
    description: 'Table summarizing department budgets, allocations, and availability. Supports both list and chat contexts via enableRowChat prop.',
    propsSchema: {
      type: 'object',
      required: ['data'],
      properties: {
        data: {
          type: 'array',
          items: {
            type: 'object',
            required: ['department_name', 'total_budget', 'allocated_amount', 'reserved', 'available_budget', 'allocation_count'],
            properties: {
              department_id: { type: 'string' },
              department_name: { type: 'string' },
              total_budget: { type: 'number' },
              total_budget_display: { type: 'string' },
              allocated_amount: { type: 'number' },
              allocated_display: { type: 'string' },
              reserved: { type: 'number' },
              reserved_display: { type: 'string' },
              available_budget: { type: 'number' },
              available_display: { type: 'string' },
              utilization_percentage: { type: 'number' },
              allocation_count: { type: 'number' },
            },
            additionalProperties: false,
          },
        },
        totals: {
          type: 'object',
          properties: {
            total_budget: { type: 'number' },
            total_budget_display: { type: 'string' },
            total_allocated: { type: 'number' },
            total_allocated_display: { type: 'string' },
            total_reserved: { type: 'number' },
            total_reserved_display: { type: 'string' },
            total_available: { type: 'number' },
            total_available_display: { type: 'string' },
            currency: { type: 'string' },
          },
          additionalProperties: false,
        },
        enableRowChat: {
          type: 'boolean',
          description: 'Enable chat column for row-level interactions (true for chat context, false for list pages)'
        },
        pagination: {
          type: 'object',
          properties: {
            page: { type: 'number' },
            pageSize: { type: 'number' },
            total: { type: 'number' },
          },
          description: 'Pagination config for list pages (omit for chat context)'
        },
      },
    },
  },
  {
    type: 'aop-project-status-summary',
    fileName: 'AOPProjectStatusSummary',
    displayName: 'AOP Project Status Summary',
    description: 'Status breakdown and department budget allocation for AOP projects',
    propsSchema: {
      type: 'object',
      properties: {
        data: {
          type: 'object',
          properties: {
            status_breakdown: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  status: { type: 'string' },
                  count: { type: 'number' },
                  budget: { type: 'number' },
                  budget_display: { type: 'string' },
                },
              },
            },
            department_budgets: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  department: { type: 'string' },
                  count: { type: 'number' },
                  budget: { type: 'number' },
                  budget_display: { type: 'string' },
                  actuals: { type: 'number' },
                  actuals_display: { type: 'string' },
                  balance: { type: 'number' },
                  balance_display: { type: 'string' },
                },
              },
            },
            totals: {
              type: 'object',
              properties: {
                total_projects: { type: 'number' },
                total_budget: { type: 'number' },
                total_budget_display: { type: 'string' },
                total_actuals: { type: 'number' },
                total_actuals_display: { type: 'string' },
                total_balance: { type: 'number' },
                total_balance_display: { type: 'string' },
                currency: { type: 'string' },
              },
            },
          },
        },
      },
    },
  },
  {
    type: 'proposal-details-card',
    fileName: 'ProposalDetailsCard',
    displayName: 'Proposal Details Card',
    description: 'Compact card with proposal status, budget, and requester, styled for chat',
    propsSchema: {
      type: 'object',
      required: ['data'],
      properties: {
        data: {
          type: 'object',
          additionalProperties: true,
        },
      },
    },
  },
  {
    type: 'proposal-details',
    fileName: 'ProposalDetails',
    displayName: 'Proposal Details',
    description: 'Display proposal or workflow run details with approval steps',
    propsSchema: {
      type: 'object',
      required: ['proposal_id'],
      properties: {
        proposal_id: {
          type: 'string',
          minLength: 1,
        },
      },
    },
  },
  {
    type: 'proposal-full-details',
    fileName: 'ProposalFullDetails',
    displayName: 'Proposal Full Details',
    description: 'Comprehensive proposal details view for list pages and chat. Shows overview, budget, timeline, attachments, and workflow status.',
    propsSchema: {
      type: 'object',
      required: ['data'],
      properties: {
        data: {
          type: 'object',
          additionalProperties: true,
        },
        playbookSlug: {
          type: 'string',
        },
      },
    },
  },
  {
    type: 'form-proposal',
    fileName: 'FormProposal',
    displayName: 'Proposal Form',
    description: 'Create or edit CapEx proposals with optional proposal_id for editing',
    propsSchema: {
      type: 'object',
      properties: {
        initialValues: {
          type: 'object',
          additionalProperties: true,
        },
        proposal_id: {
          type: 'string',
          minLength: 1,
        },
      },
    },
  },
  {
    type: 'approval-workflow-steps',
    fileName: 'ApprovalWorkflowSteps',
    displayName: 'Approval Workflow Steps',
    description: 'Display approval workflow steps with approval actions',
    propsSchema: {
      type: 'object',
      required: ['proposal_id'],
      properties: {
        approval_id: {
          type: 'string',
          minLength: 1,
        },
      },
    },
  },
  {
    type: 'form-approval-reason',
    fileName: 'FormApprovalReason',
    displayName: 'Approval Reason Form',
    description: 'Form for submitting approval actions with reasons (approve/reject/hold/release)',
    propsSchema: {
      type: 'object',
      required: ['action', 'proposal_id'],
      properties: {
        action: {
          type: 'string',
          minLength: 1,
        },
        proposal_id: {
          type: 'string',
          minLength: 1,
        },
        workflow_run_id: {
          type: 'string',
        },
        step_id: {
          type: 'string',
        },
      },
    },
  },
  // Budget Analytics components
  {
    type: 'budget-health-dashboard',
    fileName: 'BudgetHealthDashboard',
    displayName: 'Budget Health Dashboard',
    description: 'Displays budget health score, alerts, and recommendations',
    propsSchema: {
      type: 'object',
      required: ['status', 'health_score', 'health_grade'],
      properties: {
        status: { type: 'object' },
        health_score: { type: 'number' },
        health_grade: { type: 'string' },
        alerts: { type: 'array', items: { type: 'object' } },
        recommendations: { type: 'array', items: { type: 'string' } },
      },
    },
  },
  {
    type: 'fiscal-year-comparison',
    fileName: 'FiscalYearComparison',
    displayName: 'Fiscal Year Comparison',
    description: 'Compare budget allocations across multiple fiscal years',
    propsSchema: {
      type: 'object',
      required: ['data'],
      properties: {
        data: { type: 'array', items: { type: 'object' } },
        totals: { type: 'object' },
        year_over_year_change: { type: 'object' },
      },
    },
  },
  {
    type: 'top-consumers-chart',
    fileName: 'TopConsumersChart',
    displayName: 'Top Consumers Chart',
    description: 'Ranked list of top budget consumers by department or category',
    propsSchema: {
      type: 'object',
      required: ['data', 'metric', 'entity_type'],
      properties: {
        data: { type: 'array', items: { type: 'object' } },
        metric: { type: 'string', enum: ['allocated', 'reserved', 'spent', 'utilization'] },
        entity_type: { type: 'string', enum: ['department', 'category'] },
      },
    },
  },
  {
    type: 'category-distribution-chart',
    fileName: 'CategoryDistributionChart',
    displayName: 'Category Distribution Chart',
    description: 'Pie chart showing budget distribution by spending category',
    propsSchema: {
      type: 'object',
      required: ['data', 'total_budget'],
      properties: {
        data: { type: 'array', items: { type: 'object' } },
        chart_data: { type: 'object' },
        total_budget: { type: 'number' },
        total_budget_display: { type: 'string' },
      },
    },
  },
  // Platform components
  {
    type: 'users-table',
    fileName: 'UsersTable',
    displayName: 'Users Table',
    description: 'Displays users with email, roles, department, and status',
    propsSchema: {
      type: 'object',
      required: ['data'],
      properties: {
        data: {
          type: 'array',
          items: { type: 'object' },
        },
      },
    },
  },
  {
    type: 'roles-table',
    fileName: 'RolesTable',
    displayName: 'Roles Table',
    description: 'Displays roles with scope, permission count, and user count',
    propsSchema: {
      type: 'object',
      required: ['data'],
      properties: {
        data: {
          type: 'array',
          items: { type: 'object' },
        },
      },
    },
  },
  {
    type: 'departments-table',
    fileName: 'DepartmentsTable',
    displayName: 'Departments Table',
    description: 'Displays departments with member counts and hierarchy',
    propsSchema: {
      type: 'object',
      required: ['data'],
      properties: {
        data: {
          type: 'array',
          items: { type: 'object' },
        },
      },
    },
  },
  {
    type: 'audit-events-timeline',
    fileName: 'AuditEventsTimeline',
    displayName: 'Audit Events Timeline',
    description: 'Timeline view of audit events with timestamps and actors',
    propsSchema: {
      type: 'object',
      required: ['data'],
      properties: {
        data: {
          type: 'array',
          items: { type: 'object' },
        },
      },
    },
  },
];

/**
 * Component type to React component mapping
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const componentMap: Record<string, React.ComponentType<any>> = {
  'table': DynamicTable,
  'proposals-table': ProposalsTable,
  'layout': DynamicLayout,
  'card': DynamicCard,
  'chart': DynamicChart,
  'department-budget-summary': DepartmentBudgetSummary,
  'aop-project-status-summary': AOPProjectStatusSummary,
  'table-card': DynamicTableCard,
  'proposal-details': ProposalDetails,
  'proposal-details-card': ProposalDetailsCard,
  'proposal-full-details': ProposalFullDetails,
  'form-proposal': FormProposal,
  'approval-workflow-steps': ApprovalWorkflowSteps,
  'form-approval-reason': FormApprovalReason,
  // Budget Analytics components
  'budget-health-dashboard': BudgetHealthDashboard,
  'fiscal-year-comparison': FiscalYearComparison,
  'top-consumers-chart': TopConsumersChart,
  'category-distribution-chart': CategoryDistributionChart,
  // Platform components
  'users-table': UsersTable,
  'roles-table': RolesTable,
  'departments-table': DepartmentsTable,
  'audit-events-timeline': AuditEventsTimeline,
};

/**
 * Dynamic Component Registry Class
 * Manages registration and lookup of dynamic components with static imports
 */
class DynamicComponentRegistry {
  private registry: ComponentRegistry = {};
  private metadata: Map<string, DynamicComponentDefinition> = new Map();

  constructor() {
    // Initialize registry with static imports
    this.initializeRegistry();
  }

  /**
   * Initialize registry from static component map and metadata
   * @private
   */
  private initializeRegistry(): void {
    for (const meta of dynamicComponentRegistry) {
      // Store metadata
      this.metadata.set(meta.type, meta);

      // Get component from static map
      const component = componentMap[meta.type];
      if (component) {
        this.register(meta.type, { component });
      } else {
        console.warn(`Component "${meta.type}" (${meta.fileName}) not found in component map`);
      }
    }
  }

  /**
   * Get component metadata
   * @param type - Component type identifier
   * @returns Component metadata or undefined
   */
  getMetadata(type: string): DynamicComponentDefinition | undefined {
    return this.metadata.get(type);
  }

  /**
   * Register a component type
   * @param type - Component type identifier (e.g., 'table', 'layout')
   * @param entry - Component registry entry with component and optional schema
   */
  register(type: string, entry: ComponentRegistryEntry): void {
    if (this.registry[type]) {
      console.warn(`Component type "${type}" is already registered. Overwriting.`);
    }
    this.registry[type] = entry;
  }

  /**
   * Get a registered component entry
   * @param type - Component type identifier
   * @returns Component registry entry or undefined if not found
   */
  get(type: string): ComponentRegistryEntry | undefined {
    return this.registry[type];
  }

  /**
   * Check if a component type is registered
   * @param type - Component type identifier
   * @returns True if component is registered
   */
  has(type: string): boolean {
    return type in this.registry;
  }

  /**
   * Get all registered components
   * @returns Complete registry map
   */
  getAll(): ComponentRegistry {
    return { ...this.registry };
  }

  /**
   * Get all registered component types
   * @returns Array of registered type strings
   */
  getTypes(): string[] {
    return Object.keys(this.registry);
  }

  /**
   * Unregister a component type
   * @param type - Component type identifier
   */
  unregister(type: string): void {
    delete this.registry[type];
    this.metadata.delete(type);
  }

  /**
   * Clear all registered components
   */
  clear(): void {
    this.registry = {};
    this.metadata.clear();
  }
}

/**
 * Singleton instance of the component registry
 * Import and use this instance throughout your application
 * The registry is initialized immediately with all available components
 */
export const componentRegistry = new DynamicComponentRegistry();

