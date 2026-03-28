/**
 * CapEx Test Utilities
 * Test data generators and utilities for CapEx Playwright tests
 */

/**
 * Proposal category types
 */
export type ProposalCategory = 'budgeted' | 'unbudgeted';

/**
 * Proposal status types
 */
export type ProposalStatus =
  | 'draft'
  | 'submitted'
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'on_hold';

/**
 * Test proposal data interface
 */
export interface TestProposalData {
  name: string;
  amount: number;
  description: string;
  justification: string;
  category: ProposalCategory;
  departmentId?: string;
  projectId?: string;
}

/**
 * Test approval chain data interface
 */
export interface TestApprovalChainData {
  name: string;
  category: ProposalCategory;
  minAmount?: number;
  maxAmount?: number;
  approvers: string[];
}

/**
 * Generates a unique proposal name with timestamp
 * @param prefix - Optional prefix for the name
 * @returns Unique proposal name
 */
export function generateProposalName(prefix: string = 'Test Proposal'): string {
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 6);
  return `${prefix} ${timestamp}-${randomSuffix}`;
}

/**
 * Generates test proposal data
 * @param overrides - Optional overrides for specific fields
 * @returns Complete proposal data object
 */
export function generateTestProposal(overrides: Partial<TestProposalData> = {}): TestProposalData {
  return {
    name: generateProposalName(),
    amount: 50000,
    description: 'This is a test proposal description for E2E testing.',
    justification: 'Business justification for this test proposal.',
    category: 'budgeted',
    ...overrides
  };
}

/**
 * Generates test approval chain data
 * @param overrides - Optional overrides for specific fields
 * @returns Complete approval chain data object
 */
export function generateTestApprovalChain(overrides: Partial<TestApprovalChainData> = {}): TestApprovalChainData {
  const timestamp = Date.now();
  return {
    name: `Test Chain ${timestamp}`,
    category: 'budgeted',
    approvers: [],
    ...overrides
  };
}

/**
 * Common test data constants for CapEx
 */
export const CAPEX_TEST_CONSTANTS = {
  // Valid amounts
  VALID_AMOUNT: 50000,
  SMALL_AMOUNT: 1000,
  LARGE_AMOUNT: 1000000,

  // Invalid amounts
  NEGATIVE_AMOUNT: -100,
  ZERO_AMOUNT: 0,

  // Sample descriptions
  VALID_DESCRIPTION: 'This is a valid proposal description for testing purposes.',
  SHORT_DESCRIPTION: 'Short',
  EMPTY_DESCRIPTION: '',

  // Sample justifications
  VALID_JUSTIFICATION: 'Business justification for the proposed expenditure.',

  // Categories
  BUDGETED: 'budgeted' as ProposalCategory,
  UNBUDGETED: 'unbudgeted' as ProposalCategory,

  // Statuses
  DRAFT: 'draft' as ProposalStatus,
  SUBMITTED: 'submitted' as ProposalStatus,
  PENDING_APPROVAL: 'pending_approval' as ProposalStatus,
  APPROVED: 'approved' as ProposalStatus,
  REJECTED: 'rejected' as ProposalStatus,
  ON_HOLD: 'on_hold' as ProposalStatus,
} as const;

/**
 * Test data generators for different scenarios
 */
export const CapexTestDataGenerators = {
  /**
   * Generate a budgeted proposal
   */
  budgetedProposal: (): TestProposalData => generateTestProposal({
    category: 'budgeted',
    name: generateProposalName('Budgeted'),
  }),

  /**
   * Generate an unbudgeted proposal
   */
  unbudgetedProposal: (): TestProposalData => generateTestProposal({
    category: 'unbudgeted',
    name: generateProposalName('Unbudgeted'),
  }),

  /**
   * Generate a high-value proposal (likely needs multiple approvals)
   */
  highValueProposal: (): TestProposalData => generateTestProposal({
    amount: 500000,
    name: generateProposalName('High Value'),
    justification: 'High-value investment requiring thorough review and approval.',
  }),

  /**
   * Generate a low-value proposal
   */
  lowValueProposal: (): TestProposalData => generateTestProposal({
    amount: 5000,
    name: generateProposalName('Low Value'),
  }),

  /**
   * Generate invalid proposal data for validation testing
   */
  invalidProposal: (): Partial<TestProposalData> => ({
    name: '',
    amount: -100,
    description: '',
    justification: '',
  }),
} as const;

/**
 * URL helpers for CapEx pages
 */
export const capexUrls = {
  proposals: (slug: string, playbookSlug: string = 'capex') =>
    `/${slug}/playbooks/${playbookSlug}/proposals`,

  newProposal: (slug: string, playbookSlug: string = 'capex') =>
    `/${slug}/playbooks/${playbookSlug}/proposals?view=new-proposal`,

  editProposal: (slug: string, proposalId: string, playbookSlug: string = 'capex') =>
    `/${slug}/playbooks/${playbookSlug}/proposals?view=edit-proposal&proposalId=${proposalId}`,

  approvals: (slug: string, playbookSlug: string = 'capex') =>
    `/${slug}/playbooks/${playbookSlug}/approvals`,

  /** Primary CapEx planning surface (portfolio summary + project grid). */
  projects: (slug: string, playbookSlug: string = 'capex') =>
    `/${slug}/playbooks/${playbookSlug}/projects`,

  /** Legacy URL; server redirects to {@link capexRoutes.projects}. */
  budget: (slug: string, playbookSlug: string = 'capex') =>
    `/${slug}/playbooks/${playbookSlug}/budget`,

  approvalChains: (slug: string, playbookSlug: string = 'capex') =>
    `/${slug}/playbooks/${playbookSlug}/approval-matrices`,
};

/**
 * Wait helper for animations to complete
 */
export async function waitForAnimations(ms: number = 300): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
