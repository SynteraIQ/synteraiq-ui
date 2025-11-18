import type { DynamicComponentStatus } from '../../types/schema.types';
import type { RowChatContext } from '@synteraiq/design-system/components/iq/iq-panel/components/chat-context.types';

export interface UserRecord {
  id: string;
  email: string;
  full_name?: string;
  first_name?: string;
  last_name?: string;
  status?: string;
  is_active?: boolean;
  department_name?: string;
  role_names?: string[];
  created_at?: string;
  last_login?: string;
}

export interface UsersTableProps {
  data: UserRecord[];
  className?: string;
  status?: DynamicComponentStatus;
  onViewUser?: (user: UserRecord) => void;
  rowChat?: {
    getContext: (item: UserRecord) => RowChatContext | null | undefined;
    title?: string;
    onOpen?: (item: UserRecord) => void;
  };
}
