'use client';

import React from 'react';
import { Button } from '../';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FloatingChatButton } from '../../../chat/FloatingChatButton';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  pageSizeOptions?: number[];
  showPageSizeSelector?: boolean;
  showResultsCount?: boolean;
  maxPageButtons?: number;
}

export function Pagination({
  currentPage,
  totalPages,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 15, 20, 50],
  showPageSizeSelector = true,
  showResultsCount = true,
  maxPageButtons = 5,
}: PaginationProps): React.JSX.Element | null {
  const startItem = ((currentPage - 1) * pageSize) + 1;
  const endItem = Math.min(currentPage * pageSize, totalCount);
  
  // Signal to FloatingChatButton that pagination exists (to hide fixed button)
  // We'll use a data attribute on the pagination container that FloatingChatButton can detect

  const getPageNumbers = () => {
    const pages: number[] = [];
    const totalPagesToShow = Math.min(maxPageButtons, totalPages);
    
    if (totalPages <= maxPageButtons) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else if (currentPage <= Math.ceil(maxPageButtons / 2)) {
      for (let i = 1; i <= totalPagesToShow; i++) {
        pages.push(i);
      }
    } else if (currentPage >= totalPages - Math.floor(maxPageButtons / 2)) {
      for (let i = totalPages - totalPagesToShow + 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      const start = currentPage - Math.floor(maxPageButtons / 2);
      for (let i = start; i < start + totalPagesToShow; i++) {
        pages.push(i);
      }
    }
    
    return pages;
  };

  if (totalPages <= 1 && !showPageSizeSelector && !showResultsCount) {
    return null;
  }

  return (
    <div 
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-4 sm:px-6 py-4 border-t border-border"
      data-pagination-present="true"
    >
      {/* Results count and page size selector */}
      <div className="flex flex-row items-center gap-3">
        {showResultsCount && (
          <div className="text-sm text-muted-foreground whitespace-nowrap">
            Showing {startItem}-{endItem} of {totalCount}
          </div>
        )}
        
        {showPageSizeSelector && (
          <div className="flex items-center gap-1.5">
            <label htmlFor="page-size" className="text-sm text-muted-foreground whitespace-nowrap">
              Show:
            </label>
            <select
              id="page-size"
              value={pageSize}
              onChange={(e) => onPageSizeChange(parseInt(e.target.value))}
              className="border border-input rounded px-2 py-1 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
            >
              {pageSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center sm:justify-end gap-1 sm:gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="flex items-center gap-1"
          >
            <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden xs:inline">Previous</span>
            <span className="xs:hidden">Prev</span>
          </Button>
          
          {/* Page numbers - responsive display */}
          <div className="flex items-center gap-1">
            {getPageNumbers().map((pageNum, index) => (
              <Button
                key={pageNum}
                variant={pageNum === currentPage ? "default" : "outline"}
                size="sm"
                onClick={() => onPageChange(pageNum)}
                className={`w-8 h-8 p-0 text-xs sm:text-sm ${
                  // Hide middle page numbers on very small screens when there are many pages
                  getPageNumbers().length > 5 && index > 1 && index < getPageNumbers().length - 2 && pageNum !== currentPage
                    ? 'hidden xs:inline-flex' 
                    : ''
                }`}
              >
                {pageNum}
              </Button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="flex items-center gap-1"
          >
            <span className="hidden xs:inline">Next</span>
            <span className="xs:hidden">Next</span>
            <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
        </div>
      )}
      
      {/* Floating "Ask AI" button below pagination */}
      <div className="mt-4 flex justify-end">
        <FloatingChatButton position="relative" />
      </div>
    </div>
  );
}