export interface RowChatContext {
  contextType: string;
  contextId: string;
  title?: string;
  subtitle?: string;
  summary?: string;
  metadata?: Record<string, unknown>;
}

