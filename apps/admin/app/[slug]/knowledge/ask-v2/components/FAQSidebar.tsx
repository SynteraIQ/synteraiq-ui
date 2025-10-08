'use client';

import { useState } from 'react';
import { Button, Card, Skeleton } from '@synteraiq/design-system';
import { ChevronRight, HelpCircle, MessageSquare, Phone, Mail, ChevronLeft } from 'lucide-react';

interface FAQSidebarProps {
  faqs?: string[];
  isLoading?: boolean;
  onFAQClick?: (question: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function FAQSidebar({
  faqs = [],
  isLoading = false,
  onFAQClick,
  isCollapsed = false,
  onToggleCollapse
}: FAQSidebarProps) {
  const [showHelp, setShowHelp] = useState(false);

  const handleFAQClick = (question: string) => {
    onFAQClick?.(question);
  };

  // If collapsed, show only the toggle button as a small floating button
  if (isCollapsed) {
    return (
      <div className="fixed right-4 top-1/2 -translate-y-1/2 z-20">
        <Button
          variant="outline"
          size="icon"
          onClick={onToggleCollapse}
          className="h-10 w-10 rounded-full shadow-lg hover:shadow-xl bg-background border-2"
          title="Show FAQ"
        >
          <HelpCircle className="h-5 w-5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col border-l">
      {/* Header with collapse button */}
      <div className="p-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Frequently Asked Questions</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          className="h-8 w-8 p-0"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* FAQ List */}
      <div className="flex-1 overflow-auto px-4 py-3">
        {isLoading ? (
          // Loading skeleton
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : (
          <>
            {faqs.length > 0 ? (
              <div className="space-y-2">
                {faqs.map((faq, index) => (
                  <Card
                    key={index}
                    className="p-3 cursor-pointer transition-all hover:bg-muted/30"
                    onClick={() => handleFAQClick(faq)}
                  >
                    <div className="flex items-start gap-2">
                      <MessageSquare className="h-4 w-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                      <div className="flex-1">
                        <p className="text-sm leading-tight">
                          {faq}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center text-sm text-muted-foreground py-8">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                <p>No FAQs available</p>
                <p className="text-xs mt-1">Questions will appear here</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Get Help Section */}
      <div className="border-t bg-background">
        <div className="px-4 py-4">
          <Button
            variant="ghost"
            className="w-full justify-between"
            onClick={() => setShowHelp(!showHelp)}
          >
            <span className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4" />
              Get Help
            </span>
            <ChevronRight
              className={`h-4 w-4 transition-transform ${showHelp ? 'rotate-90' : ''
                }`}
            />
          </Button>

          {showHelp && (
            <div className="mt-3 space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs"
                onClick={() => window.location.href = 'mailto:support@company.com'}
              >
                <Mail className="h-3 w-3 mr-2" />
                Email Support
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs"
                onClick={() => window.location.href = 'tel:+911234567890'}
              >
                <Phone className="h-3 w-3 mr-2" />
                Call Helpdesk
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs"
              >
                <MessageSquare className="h-3 w-3 mr-2" />
                Live Chat
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
