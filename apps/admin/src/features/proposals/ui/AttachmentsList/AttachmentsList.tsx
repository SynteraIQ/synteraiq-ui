'use client';

import React from 'react';
import { Button, Badge, Card } from '@synteraiq/design-system';
import { Download, Eye, FileText, Image, FileSpreadsheet, File, Paperclip } from 'lucide-react';

interface Attachment {
  id?: string;
  file_name: string;
  file_extension: string;
  file_size?: number;
  attachment_type: string;
  description?: string | null;
  download_url?: string | null;
  preview_url?: string | null;
  uploaded_at?: string;
}

interface AttachmentsListProps {
  attachments: Attachment[];
  proposalId?: string;
  proposalName?: string;
  onView?: (attachment: Attachment) => void;
  onDownload?: (attachment: Attachment) => void;
}

export function AttachmentsList({
  attachments,
  proposalId,
  proposalName,
  onView,
  onDownload
}: AttachmentsListProps) {

  // Get appropriate icon for file type
  const getFileIcon = (extension: string) => {
    const ext = extension.toLowerCase().replace('.', '');
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext)) {
      return <Image className="w-4 h-4" />;
    }
    if (['pdf'].includes(ext)) {
      return <FileText className="w-4 h-4" />;
    }
    if (['xls', 'xlsx', 'csv'].includes(ext)) {
      return <FileSpreadsheet className="w-4 h-4" />;
    }
    return <File className="w-4 h-4" />;
  };

  // Check if file can be previewed in browser
  const canPreview = (extension: string) => {
    const ext = extension.toLowerCase().replace('.', '');
    return ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext);
  };

  // Format file size
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown size';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  // Handle view action
  const handleView = (attachment: Attachment) => {
    if (onView) {
      onView(attachment);
    } else if (attachment.preview_url || attachment.download_url) {
      // Open in new tab for preview
      window.open(attachment.preview_url || attachment.download_url || '', '_blank');
    }
  };

  // Handle download action
  const handleDownload = (attachment: Attachment) => {
    if (onDownload) {
      onDownload(attachment);
    } else if (attachment.download_url) {
      // Create a temporary anchor element to trigger download
      const link = document.createElement('a');
      link.href = attachment.download_url;
      link.download = attachment.file_name;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (!attachments || attachments.length === 0) {
    return (
      <div className="text-sm text-muted-foreground">
        No attachments available
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-2">
        <Paperclip className="w-4 h-4 text-muted-foreground" />
        <h3 className="text-sm font-medium">
          Attachments ({attachments.length})
        </h3>
      </div>

      <div className="space-y-2">
        {attachments.map((attachment, index) => (
          <Card key={attachment.id || index} className="p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="p-2 bg-muted rounded-md">
                  {getFileIcon(attachment.file_extension)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    <p className="text-sm font-medium truncate flex-1">
                      {attachment.file_name}
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      {attachment.attachment_type}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-muted-foreground">
                      {attachment.file_extension.toUpperCase()}
                    </span>
                    {attachment.file_size && (
                      <span className="text-xs text-muted-foreground">
                        {formatFileSize(attachment.file_size)}
                      </span>
                    )}
                  </div>

                  {attachment.description && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {attachment.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1">
                {canPreview(attachment.file_extension) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleView(attachment)}
                    disabled={!attachment.download_url && !attachment.preview_url}
                    title="View file"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDownload(attachment)}
                  disabled={!attachment.download_url}
                  title="Download file"
                >
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}