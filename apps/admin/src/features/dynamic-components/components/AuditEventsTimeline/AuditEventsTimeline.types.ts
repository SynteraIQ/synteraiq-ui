import type { DynamicComponentStatus } from '../../types/schema.types';

export interface AuditEventRecord {
  id: string;
  event_type: string;
  entity_type: string;
  entity_id: string;
  actor_id?: string;
  timestamp: string;
  payload?: Record<string, any>;
}

export interface AuditEventsTimelineProps {
  data: AuditEventRecord[];
  className?: string;
  status?: DynamicComponentStatus;
}

