'use client';

import { useState } from 'react';
import { useKnowledgeDocumentIQ } from '@/src/features/platform/knowledge/providers/KnowledgeDocumentIQContext';
import { downloadKnowledgeDocument } from '@/src/features/platform/knowledge/utils/document-download-utils';
import { toast } from 'sonner';
import { getStatusBadge, isDocumentReady } from '@/src/features/platform/knowledge/utils/document-status-utils';
import { formatFileSize, formatFileType } from '@/src/features/platform/common/utils/file-display-utils';
import { Badge, Button, Card, Skeleton } from '@synteraiq/design-system';
import { formatDistanceToNow } from 'date-fns';
import { useFetchDepartments } from '@/src/features/platform/departments/api/useFetchDepartments';
import {
  AlertCircle,
  Archive,
  Building,
  Calendar,
  CheckCircle,
  Download,
  File,
  FileText,
  Hash,
  HelpCircle,
  Loader2,
  MessageCircle,
  Tags,
  Trash2,
  BookOpen,
  Edit
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

export function DocumentDetails() {
  const {
    selectedDocument,
    openUpdateTagsDialog,
    onManageDocument,
    documentTopics,
    documentFAQs,
    isLoadingDocumentTopics,
    isLoadingDocumentFAQs,
    handleDocumentDelete,
    isDeletingDocument
  } = useKnowledgeDocumentIQ();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isDownloading, setIsDownloading] = useState(false);



  // Get slug from URL path
  const slug = window.location.pathname.split('/')[1];




  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
      case 'approved':
      case 'ready':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <FileText className="h-4 w-4 text-primary" />;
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

  const isReady = isDocumentReady(selectedDocument.status);

  return (
    <div className="py-2 space-y-6">

      {/* Document Header */}
      <Card className="p-4 bg-gradient-to-r from-card to-muted/20 border border-border/50 shadow-sm">
        <div className="space-y-3">
          {/* Status and Icon Row */}
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-lg bg-primary/10 flex-shrink-0">
              {getStatusIcon(selectedDocument.status)}
            </div>
            {getStatusBadge(selectedDocument.status)}
          </div>

          {/* Title */}
          <div>
            <h3 className="font-semibold text-base text-foreground leading-snug break-words">
              {selectedDocument.title}
            </h3>
            {selectedDocument.summary && (
              <p className="text-xs text-muted-foreground leading-relaxed mt-2">
                {selectedDocument.summary}
              </p>
            )}
          </div>

          {/* Quick Info Row */}
          <div className="flex items-center flex-wrap gap-3 pt-3 border-t border-border/50">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <FileText className="h-3 w-3 flex-shrink-0" />
              <span className="font-medium uppercase">
                {selectedDocument.file_type ? formatFileType(selectedDocument.file_type) : 'Document'}
              </span>
            </div>
            {selectedDocument.file_size && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <File className="h-3 w-3 flex-shrink-0" />
                <span className="font-medium">
                  {formatFileSize(selectedDocument.file_size)}
                </span>
              </div>
            )}
            {selectedDocument.page_count && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <BookOpen className="h-3 w-3 flex-shrink-0" />
                <span className="font-medium">
                  {selectedDocument.page_count} pages
                </span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="space-y-2">
        <Button
          onClick={() => router.push(`/${slug}/knowledge/ask-v2?documentId=${selectedDocument.id}`)}
          disabled={!isReady}
          size="sm"
          className="w-full text-xs h-8"
        >
          <MessageCircle className="h-3 w-3 mr-2" />
          Ask This Document
        </Button>

        <Button
          onClick={() => onManageDocument()}
          size="sm"
          variant="outline"
          className="w-full text-xs h-8"
        >
          <Edit className="h-3 w-3 mr-2" />
          Manage
        </Button>

        <div className="flex gap-2">
          <Button
            onClick={async () => {
              setIsDownloading(true);
              try {
                await downloadKnowledgeDocument(selectedDocument.id, selectedDocument.title);
                toast.success('Document downloaded successfully');
              } catch (error) {
                console.error('Failed to download document:', error);
                toast.error(error instanceof Error ? error.message : 'Failed to download document');
              } finally {
                setIsDownloading(false);
              }
            }}
            disabled={isDownloading}
            size="sm"
            variant="outline"
            className="flex-1 text-xs h-8"
          >
            {isDownloading ? (
              <>
                <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                Downloading...
              </>
            ) : (
              <>
                <Download className="h-3 w-3 mr-2" />
                Download
              </>
            )}
          </Button>

        </div>

        <Button
          onClick={() => handleDocumentDelete(selectedDocument)}
          disabled={isDeletingDocument}
          size="sm"
          variant="outline"
          className="w-full text-xs h-8 text-destructive hover:text-destructive/80 hover:bg-destructive/10"
        >
          {isDeletingDocument ? (
            <>
              <Loader2 className="h-3 w-3 mr-2 animate-spin" />
              Deleting...
            </>
          ) : (
            <>
              <Trash2 className="h-3 w-3 mr-2" />
              Delete Document
            </>
          )}
        </Button>

        {!isReady && (
          <p className="text-xs text-muted-foreground text-center">
            Document must be processed before asking questions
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
                {formatFileType(selectedDocument.file_type)}
              </p>
            </div>
          )}

          {selectedDocument.file_size && (
            <div>
              <span className="text-muted-foreground">Size:</span>
              <p className="font-medium">
                {formatFileSize(selectedDocument.file_size)}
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

      {/* Department */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-medium text-foreground flex items-center gap-2">
            <Building className="h-3 w-3" />
            Department
          </h4>
          <Button
            variant="ghost"
            size="sm"
            onClick={onManageDocument}
            className="h-6 px-2 text-xs"
          >
            Manage
          </Button>
        </div>

        <div className="flex flex-wrap gap-1">
          {selectedDocument.department_name ? (
            <Badge
              variant="secondary"
              className="text-xs px-2 py-0.5 bg-accent/30 text-accent-foreground border-accent/50"
            >
              <Building className="h-3 w-3 mr-1" />
              {selectedDocument.department_name}
            </Badge>
          ) : (
            <p className="text-xs text-muted-foreground">No department assigned</p>
          )}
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
            onClick={() => selectedDocument && openUpdateTagsDialog(selectedDocument)}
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

      {/* Document Topics */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-medium text-foreground flex items-center gap-2">
            <Hash className="h-3 w-3" />
            Topics
          </h4>
          <div className="flex items-center gap-2">
            {isLoadingDocumentTopics && (
              <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onManageDocument}
              className="h-6 px-2 text-xs"
            >
              Manage
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {isLoadingDocumentTopics ? (
            <div className="flex gap-1">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-14 rounded-full" />
            </div>
          ) : documentTopics && documentTopics.length > 0 ? (
            documentTopics.map((topic) => (
              <Badge
                key={topic.id}
                variant="outline"
                className="text-xs px-2 py-0.5 bg-accent/30 text-accent-foreground border-accent/50"
              >
                {topic.label}
              </Badge>
            ))
          ) : (
            <p className="text-xs text-muted-foreground">No topics found for this document</p>
          )}
        </div>
      </Card>

      {/* Document FAQs */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-medium text-foreground flex items-center gap-2">
            <HelpCircle className="h-3 w-3" />
            Related FAQs
            {!isLoadingDocumentFAQs && documentFAQs && documentFAQs.length > 0 && (
              <Badge variant="secondary" className="text-xs px-1.5 py-0.5 ml-1">
                {documentFAQs.length}
              </Badge>
            )}
          </h4>
          <div className="flex items-center gap-2">
            {isLoadingDocumentFAQs && (
              <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onManageDocument}
              className="h-6 px-2 text-xs"
            >
              Manage
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          {isLoadingDocumentFAQs ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-full rounded" />
              <Skeleton className="h-8 w-full rounded" />
              <Skeleton className="h-8 w-3/4 rounded" />
            </div>
          ) : documentFAQs && documentFAQs.length > 0 ? (
            documentFAQs.map((faq, index) => {
              const question = faq;
              const isLongQuestion = question.length > 80;
              const truncatedQuestion = isLongQuestion
                ? `${question.substring(0, 77)}...`
                : question;

              return (
                <div
                  key={index}
                  className="p-2 rounded border border-border/50 hover:border-primary/50 hover:bg-accent/20 transition-colors cursor-pointer group"
                  title={isLongQuestion ? question : undefined}
                  onClick={() => {
                    // Navigate to ask page with pre-filled question
                    router.push(`/${slug}/knowledge/ask-v2?q=${encodeURIComponent(question)}`);
                  }}
                >
                  <div className="flex items-start gap-2">
                    <HelpCircle className="h-3 w-3 text-primary mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground group-hover:text-primary transition-colors">
                        {truncatedQuestion}
                      </p>
                    </div>
                    <MessageCircle className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors mt-0.5 flex-shrink-0" />
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-xs text-muted-foreground">No FAQs found for this document</p>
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



    </div>
  );
}