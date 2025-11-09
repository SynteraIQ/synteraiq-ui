/**
 * Approval Matrix Constants
 *
 * Shared constants for cross-utilization workflow configuration
 */

// ========== Step Types ==========

export const STEP_TYPES = [
  { value: 'initiator_hod', label: 'Initiator HOD' },
  { value: 'spg_allocation', label: 'SPG Allocation' },
  { value: 'donor_hod', label: 'Donor HOD' },
  { value: 'senior_approval', label: 'Senior Approval' },
] as const;

// ========== Resolvers ==========

export const RESOLVERS = [
  { value: 'requesting_department', label: 'Requesting Department' },
  { value: 'donor_departments', label: 'Donor Departments' },
  { value: 'account', label: 'Account Level' },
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

// ========== Type Exports ==========

export type StepType = typeof STEP_TYPES[number]['value'];
export type ResolverType = typeof RESOLVERS[number]['value'];
export type WhenCondition = typeof WHEN_CONDITIONS[number]['value'];
