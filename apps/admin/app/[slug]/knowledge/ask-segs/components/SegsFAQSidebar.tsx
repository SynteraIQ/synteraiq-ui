import { useState } from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { ChevronRight, HelpCircle, MessageSquare, Phone, Mail } from 'lucide-react';

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

// Sample FAQs for SEGS/AGL System
const faqs: FAQItem[] = [
  {
    id: 1,
    question: "What is a hot work permit?",
    answer: "A hot work permit is required for any activities involving heat or flames, such as welding or cutting."
  },
  {
    id: 2,
    question: "How to report runway light failure?",
    answer: "Report immediately to AOCC through the maintenance log system and notify ATC."
  },
  {
    id: 3,
    question: "What are CAT II/III requirements?",
    answer: "CAT II/III operations require specific lighting configurations and serviceability levels as per DGCA guidelines."
  },
  {
    id: 4,
    question: "When to perform PAPI calibration?",
    answer: "PAPI calibration should be performed quarterly or after any maintenance work that may affect alignment."
  },
  {
    id: 5,
    question: "Safety protocols for CCR room?",
    answer: "Always follow lockout/tagout procedures, wear appropriate PPE, and ensure proper ventilation."
  },
  {
    id: 6,
    question: "Emergency contact numbers?",
    answer: "AOCC: 1234, ATC Tower: 5678, Maintenance: 9012, Emergency: 112"
  }
];

interface SegsFAQSidebarProps {
  onFAQClick?: (question: string) => void;
}

export function SegsFAQSidebar({ onFAQClick }: SegsFAQSidebarProps) {
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  const handleFAQClick = (faq: FAQItem) => {
    if (expandedFAQ === faq.id) {
      setExpandedFAQ(null);
    } else {
      setExpandedFAQ(faq.id);
      onFAQClick?.(faq.question);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* FAQ Section */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="px-4 py-3 border-b">
          <h3 className="text-sm font-semibold text-foreground">
            Frequently Asked Questions:
          </h3>
        </div>

        {/* FAQ List */}
        <div className="px-4 py-3 space-y-2">
          {faqs.map((faq) => (
            <Card
              key={faq.id}
              className={`p-3 cursor-pointer transition-all hover:bg-muted/30 ${
                expandedFAQ === faq.id ? 'bg-muted/20' : ''
              }`}
              onClick={() => handleFAQClick(faq)}
            >
              <div className="flex items-start gap-2">
                <ChevronRight 
                  className={`h-4 w-4 mt-0.5 transition-transform ${
                    expandedFAQ === faq.id ? 'rotate-90' : ''
                  }`}
                />
                <div className="flex-1">
                  <p className="text-sm font-medium leading-tight">
                    {faq.question}
                  </p>
                  {expandedFAQ === faq.id && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {faq.answer}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Get Help Section */}
      <div className="border-t bg-muted/10">
        <div className="px-4 py-3">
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
              className={`h-4 w-4 transition-transform ${
                showHelp ? 'rotate-90' : ''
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