import { Badge } from '@synteraiq/design-system';
import React from 'react';
import { DocumentStatus } from '@/src/features/platform/knowledge/model/types';

export interface StatusBadgeConfig {
  variant: 'success' | 'warning' | 'secondary' | 'destructive';
  label: string;
  animated?: boolean;
}

const STATUS_CONFIG: Record<DocumentStatus, StatusBadgeConfig> = {
  published: {
    variant: 'success',
    label: 'Published'
  },
  approved: {
    variant: 'success',
    label: 'Approved'
  },
  ready: {
    variant: 'success',
    label: 'Ready'
  },
  finished: {
    variant: 'success',
    label: 'Finished'
  },
  parsed: {
    variant: 'warning',
    label: 'Parsed',
    animated: true
  },
  processing: {
    variant: 'warning',
    label: 'Processing',
    animated: true
  },
  parsing: {
    variant: 'warning',
    label: 'Parsing',
    animated: true
  },
  chunking: {
    variant: 'warning',
    label: 'Chunking',
    animated: true
  },
  embedding: {
    variant: 'warning',
    label: 'Embedding',
    animated: true
  },
  indexing: {
    variant: 'warning',
    label: 'Indexing',
    animated: true
  },
  uploading: {
    variant: 'warning',
    label: 'Uploading',
    animated: true
  },
  draft: {
    variant: 'secondary',
    label: 'Draft'
  },
  archived: {
    variant: 'secondary',
    label: 'Archived'
  },
  failed: {
    variant: 'destructive',
    label: 'Failed'
  },
  error: {
    variant: 'destructive',
    label: 'Error'
  }
};

export function getStatusBadge(status: string): React.ReactElement {
  const config = STATUS_CONFIG[status as DocumentStatus];

  if (!config) {
    return (
      <Badge variant="secondary">
        {status}
      </Badge>
    );
  }

  const className = config.animated ? 'animate-pulse' : undefined;

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}

export function getReadyDocumentStatuses(): DocumentStatus[] {
  return ['published', 'approved', 'ready', 'finished'];
}

export function isDocumentReady(status: string): boolean {
  return getReadyDocumentStatuses().includes(status as DocumentStatus);
}