import type { DynamicComponentStatus } from '../../types/schema.types';
import type { RowChatContext } from '@synteraiq/design-system/components/iq/iq-panel/components/chat-context.types';

export interface DepartmentRecord {
  id: string;
  code: string;
  name: string;
  description?: string;
  parent_id?: string;
  manager_id?: string;
  member_count?: number;
  is_active?: boolean;
  created_at?: string;
}

export interface DepartmentsTableProps {
  data: DepartmentRecord[];
  className?: string;
  status?: DynamicComponentStatus;
  onViewDepartment?: (dept: DepartmentRecord) => void;
  rowChat?: {
    getContext: (item: DepartmentRecord) => RowChatContext | null | undefined;
    title?: string;
    onOpen?: (item: DepartmentRecord) => void;
  };
}

