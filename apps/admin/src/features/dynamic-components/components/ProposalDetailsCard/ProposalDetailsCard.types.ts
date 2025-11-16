import type { RowChatContext } from '@synteraiq/design-system/components/iq/iq-panel/components/chat-context.types';

export interface ProposalDetailsRecord {
  id: string;
  proposal_no?: string | null;
  name?: string | null;
  status?: string | null;
  status_display?: string | null;
  status_semantic?: 'success' | 'warning' | 'danger' | 'info' | string | null;
  department_name?: string | null;
  amount_display?: string | null;
  total_cost_display?: string | null;
  submitted_by_name?: string | null;
  requester_name?: string | null;
  justification?: string | null;
}

export interface ProposalDetailsCardProps {
  data: ProposalDetailsRecord;
  className?: string;
  rowChat?: {
    getContext?: (item: ProposalDetailsRecord) => RowChatContext | null | undefined;
    title?: string;
  };
  showActions?: boolean;
}


