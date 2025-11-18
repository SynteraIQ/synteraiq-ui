'use client';

import React from 'react';
import { Paperclip, Eye, Download } from 'lucide-react';
import { Button, Badge, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@synteraiq/design-system';
import { linearTokens } from '@synteraiq/design-system';

interface AttachmentIconDropdownProps {
  attachmentCount: number;
  proposalId: string;
  playbookSlug?: string;
  onViewAll?: () => void;
  onDownloadAll?: () => void;
}

export function AttachmentIconDropdown({
  attachmentCount,
  proposalId,
  playbookSlug = 'capex',
  onViewAll,
  onDownloadAll,
}: AttachmentIconDropdownProps) {
  // Don't render if no attachments
  if (attachmentCount === 0) {
    return null;
  }

  const handleViewAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onViewAll?.();
  };

  const handleDownloadAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDownloadAll?.();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => e.stopPropagation()}
          className={linearTokens.table.actions.button}
          title={`${attachmentCount} attachment${attachmentCount !== 1 ? 's' : ''}`}
        >
          <Paperclip className={linearTokens.table.actions.icon} />
          {attachmentCount > 0 && (
            <Badge
              variant="secondary"
              className="ml-1 h-4 min-w-4 px-1 text-[10px] font-medium"
            >
              {attachmentCount > 99 ? '99+' : attachmentCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem onClick={handleViewAll}>
          <Eye className="h-3.5 w-3.5 mr-2" />
          View All
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDownloadAll}>
          <Download className="h-3.5 w-3.5 mr-2" />
          Download All
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

