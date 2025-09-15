import { useState } from 'react';
import { ChevronDown, ChevronRight, HelpCircle } from 'lucide-react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

const faqs: FAQItem[] = [
  {
    id: '1',
    category: 'Getting Started',
    question: 'How do I search across multiple documents?',
    answer: 'Select the documents you want to search from the Topics sidebar on the left, then type your question in the chat. The AI will search across all selected documents.'
  },
  {
    id: '2',
    category: 'Getting Started',
    question: 'What types of documents can I search?',
    answer: 'You can search through SOPs, Manuals, Policies, Guidelines, and Templates. Use the filter buttons to narrow down by document type.'
  },
  {
    id: '3',
    category: 'Search Tips',
    question: 'How can I get better search results?',
    answer: 'Be specific in your questions. Instead of "maintenance", try "What are the maintenance procedures for AGL systems?" Include context when relevant.'
  },
  {
    id: '4',
    category: 'Search Tips',
    question: 'Can I search for specific procedures?',
    answer: 'Yes! You can search for specific procedures, troubleshooting steps, compliance requirements, or any information contained in your knowledge base.'
  },
  {
    id: '5',
    category: 'Document Management',
    question: 'How do I know which documents are available?',
    answer: 'The Topics sidebar shows all available documents. Documents marked as "Ready", "Published", or "Approved" are searchable.'
  },
  {
    id: '6',
    category: 'Document Management',
    question: 'Can I upload new documents?',
    answer: 'To upload new documents, go to the Knowledge Train section where you can upload and process documents for the knowledge base.'
  },
  {
    id: '7',
    category: 'Advanced Features',
    question: 'Can I compare information across documents?',
    answer: 'Yes! Select multiple documents and ask comparison questions like "What are the differences in maintenance procedures between these documents?"'
  },
  {
    id: '8',
    category: 'Advanced Features',
    question: 'How do I export search results?',
    answer: 'After getting your answer, you can copy the response or use the export feature (if available) to save the information for later use.'
  }
];

export const KnowledgeFAQSidebar = () => {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['Getting Started']));

  const toggleItem = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  // Group FAQs by category
  const groupedFaqs = faqs.reduce((acc, faq) => {
    const category = faq.category || 'General';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(faq);
    return acc;
  }, {} as Record<string, FAQItem[]>);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-medium">Frequently Asked Questions</h3>
        </div>
      </div>

      {/* FAQ List */}
      <div className="px-4 pb-4">
        <div className="space-y-4">
          {Object.entries(groupedFaqs).map(([category, categoryFaqs]) => (
            <div key={category} className="space-y-2">
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category)}
                className="flex items-center gap-1 w-full text-left hover:text-primary transition-colors"
              >
                {expandedCategories.has(category) ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronRight className="h-3 w-3" />
                )}
                <span className="text-xs font-medium text-muted-foreground">{category}</span>
              </button>

              {/* Category Items */}
              {expandedCategories.has(category) && (
                <div className="ml-4 space-y-2">
                  {categoryFaqs.map((faq) => (
                    <div key={faq.id} className="space-y-1">
                      <button
                        onClick={() => toggleItem(faq.id)}
                        className="flex items-start gap-2 w-full text-left hover:text-primary transition-colors group"
                      >
                        <ChevronRight
                          className={`h-3 w-3 mt-0.5 transition-transform ${
                            expandedItems.has(faq.id) ? 'rotate-90' : ''
                          }`}
                        />
                        <span className="text-xs font-medium group-hover:text-primary">
                          {faq.question}
                        </span>
                      </button>

                      {expandedItems.has(faq.id) && (
                        <div className="ml-5 mt-1">
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Help Footer */}
      <div className="px-4 py-3 border-t bg-muted/30">
        <p className="text-xs text-muted-foreground">
          Need more help? Try asking your question in the chat or visit the documentation.
        </p>
      </div>
    </div>
  );
};