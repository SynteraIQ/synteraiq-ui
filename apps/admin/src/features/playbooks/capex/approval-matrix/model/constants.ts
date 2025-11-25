/**
 * Approval Matrix Constants
 *
 * Shared constants for cross-utilization workflow configuration
 */

// ========== Resolvers ==========

export const RESOLVERS = [
  {
    value: 'role',
    label: 'Role-based (Simple)',
    description: 'Any user with this role (no department context)'
  },
  {
    value: 'source',
    label: 'Requesting Department',
    description: "Department making the proposal (e.g., Source HOD)"
  },
  {
    value: 'donors',
    label: 'Contributing Departments',
    description: 'Departments providing budget (parallel approval at runtime)'
  },
  {
    value: 'strategic',
    label: 'Strategic (Central)',
    description: 'Strategic/central approvers (SPG, VP, EVP, CFO, CEO)'
  },
] as const;

// ========== Execution Conditions ==========

export const WHEN_CONDITIONS = [
  {
    value: 'always',
    label: 'Always',
    description: 'This step always executes'
  },
  {
    value: 'shortfall_exists',
    label: 'Shortfall Exists',
    description: 'Only if HOD cannot fulfill full request'
  },
  {
    value: 'no_shortfall',
    label: 'No Shortfall',
    description: 'Only if fully allocated by HOD'
  },
  {
    value: 'external_request',
    label: 'External Request',
    description: 'Only for external requests'
  },
  {
    value: 'internal_request',
    label: 'Internal Request',
    description: 'Only for internal requests'
  },
  {
    value: 'custom',
    label: 'Custom Expression',
    description: 'Enter custom condition expression'
  },
] as const;

// ========== Priority Levels ==========

export const PRIORITY_LEVELS = [
  { value: 25, label: 'Low', description: 'Checked last if multiple matrices match' },
  { value: 50, label: 'Medium', description: 'Default priority level' },
  { value: 75, label: 'High', description: 'Checked before lower priorities' },
  { value: 100, label: 'Critical', description: 'Checked first, highest priority' },
] as const;

// ========== Type Exports ==========

export type ResolverType = typeof RESOLVERS[number]['value'];
export type WhenCondition = typeof WHEN_CONDITIONS[number]['value'];
export type PriorityLevel = typeof PRIORITY_LEVELS[number]['value'];
