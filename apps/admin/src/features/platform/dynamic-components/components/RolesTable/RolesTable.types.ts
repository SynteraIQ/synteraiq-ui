import type { DynamicComponentStatus } from '../../types/schema.types';
import type { RowChatContext } from '@synteraiq/design-system/components/iq/iq-panel/components/chat-context.types';

export interface RoleRecord {
  id: string;
  name: string;
  description?: string;
  scope?: string;
  is_system?: boolean;
  permission_count?: number;
  user_count?: number;
  created_at?: string;
}

export interface RolesTableProps {
  data: RoleRecord[];
  className?: string;
  status?: DynamicComponentStatus;
  onViewRole?: (role: RoleRecord) => void;
  rowChat?: {
    getContext: (item: RoleRecord) => RowChatContext | null | undefined;
    title?: string;
    onOpen?: (item: RoleRecord) => void;
  };
}

