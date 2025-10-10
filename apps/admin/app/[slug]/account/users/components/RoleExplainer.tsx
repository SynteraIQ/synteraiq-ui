'use client';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@synteraiq/design-system/shadcn/popover';
import { Badge } from '@synteraiq/design-system';
import { HelpCircle, CheckCircle, XCircle, Shield, Users, Briefcase } from 'lucide-react';

interface RoleExplainerProps {
  roleSlug: string;
  roleName: string;
  className?: string;
}

const ROLE_EXPLANATIONS: Record<string, {
  whoShouldHave: string;
  canDo: string[];
  cannotDo: string[];
  examples: string[];
  icon: typeof Shield;
  color: string;
}> = {
  'account-admin': {
    whoShouldHave: 'C-level executives, IT administrators, trusted senior managers',
    canDo: [
      'Create and delete workspaces',
      'Manage all users across account',
      'Assign any role to anyone',
      'Configure billing and subscription',
      'Access audit logs',
      'Full system access'
    ],
    cannotDo: ['Nothing - this role has full access'],
    examples: [
      'CIO managing entire organization',
      'IT Admin setting up account structure',
      'CEO with full oversight'
    ],
    icon: Shield,
    color: 'red'
  },
  'workspace-admin': {
    whoShouldHave: 'Business unit heads, department managers, team leads',
    canDo: [
      'Manage users in assigned workspaces',
      'Assign roles within workspaces',
      'Create departments',
      'Configure workspace settings',
      'Manage workflows',
      'View audit logs'
    ],
    cannotDo: [
      'Delete workspaces',
      'Create new workspaces',
      'Manage users in other workspaces',
      'Change billing settings'
    ],
    examples: [
      'Finance Manager managing Finance workspace',
      'Operations Head for Operations workspace',
      'Project Lead for specific initiative'
    ],
    icon: Users,
    color: 'blue'
  },
  'workspace-member': {
    whoShouldHave: 'All users who need basic workspace access',
    canDo: [
      'View workspace',
      'Access assigned modules',
      'Collaborate with team members'
    ],
    cannotDo: [
      'Manage users or roles',
      'Configure workspace settings',
      'Use modules without explicit module roles'
    ],
    examples: [
      'Team member with basic access',
      'Consultant with limited permissions',
      'New employee during onboarding'
    ],
    icon: Users,
    color: 'gray'
  },
  'workspace-viewer': {
    whoShouldHave: 'Auditors, executives needing overview, reporting users',
    canDo: [
      'View workspace information',
      'See user list',
      'View departments',
      'Read-only access to data'
    ],
    cannotDo: [
      'Make any changes',
      'Create or edit records',
      'Manage users'
    ],
    examples: [
      'External auditor reviewing structure',
      'Executive viewing organizational layout',
      'Reporting analyst reading data'
    ],
    icon: Users,
    color: 'gray'
  },
  'capex-admin': {
    whoShouldHave: 'Finance managers, budget controllers, CapEx process owners',
    canDo: [
      'Create and submit proposals',
      'Approve/reject requests',
      'Manage budgets',
      'Upload AOP/projects',
      'Configure approval workflows',
      'Full CapEx functionality'
    ],
    cannotDo: [
      'Manage users (use Workspace Admin for this)',
      'Access other modules without separate roles'
    ],
    examples: [
      'CFO managing capital budget',
      'Finance Manager approving proposals',
      'Budget Controller tracking expenses'
    ],
    icon: Briefcase,
    color: 'green'
  },
  'capex-viewer': {
    whoShouldHave: 'Team members who need to view CapEx data, analysts',
    canDo: [
      'View proposals',
      'See approval status',
      'Read budget information',
      'Export reports'
    ],
    cannotDo: [
      'Create or edit proposals',
      'Approve requests',
      'Modify budgets'
    ],
    examples: [
      'Department staff viewing their requests',
      'Analyst pulling reports',
      'Executive dashboards'
    ],
    icon: Briefcase,
    color: 'green'
  },
  'field-admin': {
    whoShouldHave: 'Operations managers, field coordinators, knowledge managers',
    canDo: [
      'Upload and manage documents',
      'Configure knowledge base',
      'Manage field operations data',
      'Full Field module access'
    ],
    cannotDo: [
      'Manage users (use Workspace Admin for this)',
      'Access other modules without separate roles'
    ],
    examples: [
      'Operations Manager organizing field data',
      'Knowledge Manager curating documents',
      'Field Coordinator managing operations'
    ],
    icon: Briefcase,
    color: 'purple'
  },
  'field-viewer': {
    whoShouldHave: 'Field staff, contractors, anyone needing read access',
    canDo: [
      'View field documents',
      'Search knowledge base',
      'Read field operations data'
    ],
    cannotDo: [
      'Upload documents',
      'Edit knowledge base',
      'Modify field data'
    ],
    examples: [
      'Field technician accessing manuals',
      'Contractor viewing procedures',
      'Staff reading SOPs'
    ],
    icon: Briefcase,
    color: 'purple'
  }
};

export default function RoleExplainer({ roleSlug, roleName, className }: RoleExplainerProps) {
  const explanation = ROLE_EXPLANATIONS[roleSlug];
  
  if (!explanation) {
    return null; // No explanation available for this role
  }

  const Icon = explanation.icon;
  const colorClasses = {
    red: 'text-red-600 bg-red-50 border-red-200',
    blue: 'text-blue-600 bg-blue-50 border-blue-200',
    green: 'text-green-600 bg-green-50 border-green-200',
    purple: 'text-purple-600 bg-purple-50 border-purple-200',
    gray: 'text-gray-600 bg-gray-50 border-gray-200',
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={`inline-flex items-center gap-1 text-gray-400 transition-colors hover:text-gray-600 ${className}`}
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-96" align="start">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start gap-3">
            <div className={`rounded-lg border p-2 ${colorClasses[explanation.color as keyof typeof colorClasses]}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900">{roleName}</h4>
              <Badge variant="outline" className="mt-1 text-xs">
                {roleSlug}
              </Badge>
            </div>
          </div>

          {/* Who should have */}
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Who should have this role?
            </p>
            <p className="text-sm text-gray-700">{explanation.whoShouldHave}</p>
          </div>

          {/* Can do */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Can Do
            </p>
            <ul className="space-y-1">
              {explanation.canDo.map((item, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cannot do */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Cannot Do
            </p>
            <ul className="space-y-1">
              {explanation.cannotDo.map((item, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Examples */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Example Use Cases
            </p>
            <ul className="space-y-1">
              {explanation.examples.map((example, index) => (
                <li key={index} className="text-sm text-gray-600">
                  • {example}
                </li>
              ))}
            </ul>
          </div>

          {/* Best practice tip */}
          <div className="rounded-lg bg-blue-50 p-3">
            <p className="text-xs text-blue-900">
              <strong>💡 Best Practice:</strong>{' '}
              {roleSlug.includes('admin')
                ? 'Assign admin roles carefully. Consider using viewer roles for most users and admin only for those who need full control.'
                : roleSlug.includes('viewer')
                ? 'Perfect for users who need visibility but not editing capabilities. Safer than admin roles.'
                : 'This is a foundational role. Most users should have this along with specific module roles.'}
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

