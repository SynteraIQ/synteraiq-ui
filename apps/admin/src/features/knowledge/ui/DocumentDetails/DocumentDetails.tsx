'use client';

import React, { useState } from 'react';
import { useKnowledgeDocumentIQ } from '@/src/providers/KnowledgeDocumentIQContext';
import { Badge, Button, Card } from '@synteraiq/design-system';
import { UpdateTagsDialog } from '@/src/features/knowledge/ui/UpdateTagsDialog/UpdateTagsDialog';
import {
  FileText,
  MessageCircle,
  Tags,
  Calendar,
  File,
  HardDrive,
  BookOpen,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';

export function DocumentDetails() {
  const { selectedDocument, refetch } = useKnowledgeDocumentIQ();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Get slug from URL path
  const slug = window.location.pathname.split('/')[1];

  // UpdateTagsDialog state
  const [updateTagsOpen, setUpdateTagsOpen] = useState(false);

  // Handle tags dialog
  const handleOpenTagsDialog = () => {
    setUpdateTagsOpen(true);
  };

  const handleTagsUpdated = () => {
    refetch(); // Refetch documents to get updated data
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge variant="success">Published</Badge>;
      case 'approved':
        return <Badge variant="success">Approved</Badge>;
      case 'ready':
        return <Badge variant="success">Ready</Badge>;
      case 'parsed':
        return <Badge variant="warning" className="animate-pulse">Parsed</Badge>;
      case 'chunked':
        return <Badge variant="warning" className="animate-pulse">Chunked</Badge>;
      case 'processing':
        return <Badge variant="warning" className="animate-pulse">Processing</Badge>;
      case 'draft':
        return <Badge variant="secondary">Draft</Badge>;
      case 'archived':
        return <Badge variant="secondary">Archived</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
      case 'approved':
      case 'ready':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <FileText className="h-4 w-4 text-muted-foreground" />;
    }
  };

  if (!selectedDocument) {
    return (
      <div className="p-6 text-center">
        <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">
          Select a document to view its details
        </p>
      </div>
    );
  }

  const isReady = ['published', 'approved', 'ready'].includes(selectedDocument.status);

  return (
    <div className="p-6 space-y-6">
      {/* Document Header */}
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          {getStatusIcon(selectedDocument.status)}
          <div className="flex-1">
            <h3 className="font-semibold text-sm leading-tight">
              {selectedDocument.title}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              {getStatusBadge(selectedDocument.status)}
            </div>
          </div>
        </div>

        {selectedDocument.summary && (
          <p className="text-xs text-muted-foreground leading-relaxed">
            {selectedDocument.summary}
          </p>
        )}
      </div>

      {/* File Information */}
      <Card className="p-4 space-y-3">
        <h4 className="text-xs font-medium text-foreground flex items-center gap-2">
          <File className="h-3 w-3" />
          File Information
        </h4>

        <div className="grid grid-cols-2 gap-3 text-xs">
          {selectedDocument.file_type && (
            <div>
              <span className="text-muted-foreground">Type:</span>
              <p className="font-medium uppercase">
                {selectedDocument.file_type.replace('.', '')}
              </p>
            </div>
          )}

          {selectedDocument.file_size && (
            <div>
              <span className="text-muted-foreground">Size:</span>
              <p className="font-medium">
                {(selectedDocument.file_size / 1024 / 1024).toFixed(1)} MB
              </p>
            </div>
          )}

          {selectedDocument.page_count && (
            <div>
              <span className="text-muted-foreground">Pages:</span>
              <p className="font-medium">{selectedDocument.page_count}</p>
            </div>
          )}

          <div>
            <span className="text-muted-foreground">Category:</span>
            <p className="font-medium capitalize">
              {selectedDocument.category || selectedDocument.type || 'Document'}
            </p>
          </div>
        </div>
      </Card>

      {/* Tags */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-medium text-foreground flex items-center gap-2">
            <Tags className="h-3 w-3" />
            Tags
          </h4>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleOpenTagsDialog}
            className="h-6 px-2 text-xs"
          >
            Manage
          </Button>
        </div>

        <div className="flex flex-wrap gap-1">
          {selectedDocument.tags && selectedDocument.tags.length > 0 ? (
            selectedDocument.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs px-1.5 py-0.5 bg-primary/10 text-primary"
              >
                {tag}
              </Badge>
            ))
          ) : (
            <p className="text-xs text-muted-foreground">No tags assigned</p>
          )}
        </div>
      </Card>

      {/* Timestamps */}
      <Card className="p-4 space-y-3">
        <h4 className="text-xs font-medium text-foreground flex items-center gap-2">
          <Calendar className="h-3 w-3" />
          Timeline
        </h4>

        <div className="space-y-2 text-xs">
          <div>
            <span className="text-muted-foreground">Created:</span>
            <p className="font-medium">
              {formatDistanceToNow(new Date(selectedDocument.created_at), { addSuffix: true })}
            </p>
          </div>
          <div>
            <span className="text-muted-foreground">Updated:</span>
            <p className="font-medium">
              {formatDistanceToNow(new Date(selectedDocument.updated_at), { addSuffix: true })}
            </p>
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="space-y-2">
        <Button
          onClick={() => router.push(`/${slug}/knowledge/ask/${selectedDocument.id}`)}
          disabled={!isReady}
          size="sm"
          className="w-full text-xs h-8"
        >
          <MessageCircle className="h-3 w-3 mr-2" />
          Ask This Document
        </Button>

        {!isReady && (
          <p className="text-xs text-muted-foreground text-center">
            Document must be processed before asking questions
          </p>
        )}
      </div>

      {/* UpdateTagsDialog */}
      <UpdateTagsDialog
        document={selectedDocument}
        open={updateTagsOpen}
        onOpenChange={setUpdateTagsOpen}
        onTagsUpdated={handleTagsUpdated}
      />
    </div>
  );
}