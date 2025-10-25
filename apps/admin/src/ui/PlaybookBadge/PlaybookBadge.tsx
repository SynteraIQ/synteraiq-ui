/**
 * PlaybookBadge Component
 * 
 * Displays playbook information (name, version, ID) at the top of playbook pages
 * This ensures users know which playbook instance they're working with
 */

'use client';

import { Badge, getPlaybookIconElement } from '@synteraiq/design-system';
import { Copy } from 'lucide-react';
import { useState } from 'react';

interface PlaybookBadgeProps {
  playbookName: string;
  playbookVersion?: string;
  playbookId?: string;
  playbookSlug?: string;
  status?: 'active' | 'draft' | 'archived';
  className?: string;
}

export const PlaybookBadge = ({
  playbookName,
  playbookVersion = '1.0.0',
  playbookId,
  playbookSlug = 'capex',
  status = 'active',
  className = '',
}: PlaybookBadgeProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopyId = () => {
    if (playbookId) {
      navigator.clipboard.writeText(playbookId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const statusColors = {
    active: 'bg-green-100 text-green-700 border-green-200',
    draft: 'bg-gray-100 text-gray-700 border-gray-200',
    archived: 'bg-orange-100 text-orange-700 border-orange-200',
  };

  return (
    <div
      className={`flex items-center gap-3 px-4 py-2.5 bg-muted/30 border border-border/50 rounded-lg ${className}`}
    >
      {/* Playbook Icon */}
      <div className="flex-shrink-0">
        {getPlaybookIconElement(playbookSlug, 'h-5 w-5 text-foreground')}
      </div>

      {/* Playbook Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-foreground">
            {playbookName}
          </span>
          <span className="text-xs text-muted-foreground">
            v{playbookVersion}
          </span>
        </div>
        {playbookId && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-xs text-muted-foreground font-mono">
              ID: {playbookId.substring(0, 8)}...
            </span>
            <button
              onClick={handleCopyId}
              className="text-muted-foreground hover:text-foreground transition-colors"
              title="Copy full ID"
            >
              <Copy className="h-3 w-3" />
            </button>
            {copied && (
              <span className="text-xs text-green-600">Copied!</span>
            )}
          </div>
        )}
      </div>

      {/* Status Badge */}
      <Badge
        variant="outline"
        className={`text-xs px-2 py-0.5 ${statusColors[status]}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    </div>
  );
};

