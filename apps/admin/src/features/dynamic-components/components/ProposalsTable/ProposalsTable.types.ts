/**
 * Proposals Table Types
 *
 * Defines the expected shape of proposals rendered by the ProposalsTable component.
 * Designed to work with the CAPEX proposal model while remaining flexible.
 */

/**
 * Represents a single proposal row. Fields are optional to support varied data sources.
 */
export interface ProposalRecord {
  id?: string;
  name?: string;
  title?: string;
  proposal?: string;
  proposal_no?: string;
  department_name?: string;
  amount?: number | string;
  amount_display?: string;
  amountDisplay?: string;
  amount_display_full?: string;
  total_cost_display?: string;
  budgetDisplay?: string;
  status?: string;
  status_display?: string;
  statusDisplay?: string;
  status_semantic?: string;
  priority?: string;
  requester_name?: string;
  submitted_by_name?: string;
  submitter_name?: string;
  submitted_by?: string;
  created_at_display?: string;
  [key: string]: unknown;
}

/**
 * Props for the ProposalsTable component.
 */
export interface ProposalsTableProps {
  /** Primary data source for proposals (preferred key) */
  data: ProposalRecord[];

  /** Optional array of action types to display (e.g., 'approve') */
  actions?: string[];

  /** Optional callback for component interactions */
  onCallback?: (type: string, message: string) => void;
}

