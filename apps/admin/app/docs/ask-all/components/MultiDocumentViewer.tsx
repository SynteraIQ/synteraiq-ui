'use client';

import { useState } from 'react';
import { FileText, ChevronLeft, ChevronRight, Loader2, List } from 'lucide-react';
import { Button, Badge, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@synteraiq/design-system';
import { DocumentViewer } from '../../components/DocumentViewer';

interface Document {
  id: string;
  title: string;
  summary?: string;
  type: string;
  status: string;
  file_url?: string;
  [key: string]: any;
}

interface MultiDocumentViewerProps {
  documents: Document[];
  currentIndex: number;
  onPrevious: () => void;
  onNext: () => void;
  onSelectDocument: (index: number) => void;
}

export function MultiDocumentViewer({
  documents,
  currentIndex,
  onPrevious,
  onNext,
  onSelectDocument
}: MultiDocumentViewerProps) {
  const currentDocument = documents[currentIndex];
  const totalDocuments = documents.length;
  
  if (!currentDocument) {
    return (
      <div className="h-full flex flex-col border">
        <div className="border-b bg-muted/30 px-0 py-3">
          <h3 className="text-sm font-semibold text-foreground px-4">Document Preview</h3>
        </div>
        <div className="flex items-center justify-center p-8 flex-1">
          <div className="text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto" />
            <p className="mt-2 text-xs text-muted-foreground">No documents available</p>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="h-full flex flex-col">
      {/* Navigation Header */}
      <div className="border-b bg-muted/30 px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onPrevious}
              disabled={currentIndex === 0}
              className="h-7 w-7 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {currentIndex + 1} of {totalDocuments}
              </span>
              <div className="h-4 w-px bg-border" />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="h-7 px-2 text-xs font-medium max-w-[200px]"
                  >
                    <List className="h-3.5 w-3.5 mr-1" />
                    <span className="truncate">{currentDocument.title}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[300px]">
                  {documents.map((doc, index) => (
                    <DropdownMenuItem
                      key={doc.id}
                      onClick={() => onSelectDocument(index)}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <FileText className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                        <span className="text-xs truncate">{doc.title}</span>
                      </div>
                      {index === currentIndex && (
                        <Badge variant="secondary" className="text-xs h-4 px-1">
                          Current
                        </Badge>
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onNext}
              disabled={currentIndex === totalDocuments - 1}
              className="h-7 w-7 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {currentDocument.type || 'document'}
            </Badge>
            {currentDocument.page_count && (
              <span className="text-xs text-muted-foreground">
                {currentDocument.page_count} pages
              </span>
            )}
          </div>
        </div>
      </div>
      
      {/* Document Viewer */}
      <div className="flex-1 overflow-hidden">
        <DocumentViewer
          key={currentDocument.id} // Force remount on document change
          documentId={currentDocument.id}
          fileName={currentDocument.title}
          fileUrl={currentDocument.file_url}
        />
      </div>
    </div>
  );
}