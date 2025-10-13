import { useState, useMemo } from 'react';
import { Button, Card, Skeleton, Input } from '@synteraiq/design-system';
import { ChevronRight, HelpCircle, MessageSquare, Phone, Mail, Search } from 'lucide-react';

interface SegsFAQSidebarProps {
  faqs?: string[];
  selectedTopics?: string[];
  isLoading?: boolean;
  onFAQClick?: (question: string) => void;
}

export function SegsFAQSidebar({ faqs = [], selectedTopics, isLoading = false, onFAQClick }: SegsFAQSidebarProps) {
  const [showHelp, setShowHelp] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleFAQClick = (question: string) => {
    onFAQClick?.(question);
  };

  // Filter FAQs based on search query
  const filteredFAQs = useMemo(() => {
    if (!searchQuery.trim()) return faqs;

    const query = searchQuery.toLowerCase();
    return faqs.filter(faq =>
      faq.toLowerCase().includes(query)
    );
  }, [faqs, searchQuery]);

  return (
    <div className="h-full flex flex-col">
      {/* Header with Search */}
      <div className="px-4 py-3 border-b">
        <h3 className="text-sm font-semibold text-foreground">Frequently Asked Questions</h3>

        {/* Search Input */}
        {faqs.length > 0 && !isLoading && (
          <div className="mt-3 relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 pr-3 text-xs"
            />
          </div>
        )}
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
            {faqs.length === 0 ? (
              <div className="text-center text-sm text-muted-foreground py-8">
                No FAQs available
              </div>
            ) : filteredFAQs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <p className="text-sm text-muted-foreground">No FAQs found</p>
                <p className="text-xs text-muted-foreground mt-1">Try a different search term</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredFAQs.map((faq, index) => (
                  <Card
                    key={index}
                    className="p-3 cursor-pointer transition-all hover:bg-muted/30"
                    onClick={() => handleFAQClick(faq)}
                  >
                    <div className="flex items-start gap-2">
                      <MessageSquare className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium leading-tight">
                          {faq}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Get Help Section - Aligned with chat input */}
      <div className="border-t bg-background">
        <div className="px-4 py-4">
          <Button
            variant="ghost"
            className="w-full justify-between"
            onClick={() => setShowHelp(!showHelp)}
          >
            <span className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4" />
              Get Help ?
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
                onClick={() => window.location.href = 'mailto:support@gmr.aero'}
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