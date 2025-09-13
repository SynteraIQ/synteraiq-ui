'use client';

import { Card, Badge, Button, ScrollArea } from '@synteraiq/design-system';
import { HelpCircle, ChevronRight, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Selected FAQs from AGL SOPs
const mockFAQs = [
    {
        id: 1,
        question: "How are AGL complaints from ATC communicated and recorded?",
        answer: "AGL complaints from ATC are received through AOCC and recorded in the maintenance log. The Shift Engineer coordinates with the maintenance team and updates the status in the CMS system.",
        category: "Communication",
        sopRef: "SOP-201"
    },
    {
        id: 2,
        question: "What PPE must be worn during AGL light maintenance?",
        answer: "Mandatory PPE includes safety helmet, high-visibility vest, safety shoes, safety gloves, and protective eyewear. Additional PPE may be required based on specific work conditions.",
        category: "Safety",
        sopRef: "SOP-203"
    },
    {
        id: 3,
        question: "What permissions are required before entering the runway?",
        answer: "Permission must be obtained from AOCC/ODM and ATC. The area must be taken under local control, and proper coordination with all stakeholders is required before entering the runway.",
        category: "Operations",
        sopRef: "SOP-203, SOP-214"
    },
    {
        id: 4,
        question: "How often are photometric tests required for runway lights?",
        answer: "Photometric tests are required annually for elevated lights and every six months for inset runway lights, or as specified by DGCA regulations.",
        category: "Testing",
        sopRef: "SOP-207"
    },
    {
        id: 5,
        question: "What is the procedure during CAT II/III lighting system failures?",
        answer: "Immediate notification to ATC and AOCC, assessment of failure impact, implementation of standard mitigation measures, and restoration with priority based on operational requirements.",
        category: "Emergency",
        sopRef: "SOP-208, SOP-220"
    },
    {
        id: 6,
        question: "How is PAPI calibration performed and documented?",
        answer: "PAPI calibration is done using a clinometer for ground calibration or check stick method. Results are documented in the calibration log and reported to AOCC after completion.",
        category: "Calibration",
        sopRef: "SOP-215, SOP-216"
    },
    {
        id: 7,
        question: "What safety precautions are required for manhole work?",
        answer: "Gas testing for toxic gases, proper ventilation, use of safety harness, presence of standby person, and obtaining necessary permissions from AOCC/ODM before opening manholes.",
        category: "Safety",
        sopRef: "SOP-206"
    },
    {
        id: 8,
        question: "How are stop bars controlled during low visibility operations?",
        answer: "During CAT II/III operations, stop bars are controlled by ATC in remote mode. Local control requires specific permissions and coordination with AOCC and must be restored to remote after maintenance.",
        category: "LVO",
        sopRef: "SOP-202"
    },
    {
        id: 9,
        question: "What is the escalation process for delayed AGL responses?",
        answer: "Initial report to Shift Engineer, escalation to Duty Manager after 15 minutes, further escalation to Senior Management if unresolved within 30 minutes, with continuous status updates to ATC.",
        category: "Procedures",
        sopRef: "Multiple SOPs"
    },
    {
        id: 10,
        question: "How is monsoon preparedness ensured for AGL systems?",
        answer: "Checking low-lying areas for water accumulation, sealing cable entries, testing insulation resistance, verifying CCR trip circuits, and ensuring all drainage systems are clear before monsoon season.",
        category: "Maintenance",
        sopRef: "SOP-212"
    }
];

// Group FAQs by category
const groupedFAQs = mockFAQs.reduce((acc, faq) => {
    if (!acc[faq.category]) {
        acc[faq.category] = [];
    }
    acc[faq.category].push(faq);
    return acc;
}, {} as Record<string, typeof mockFAQs>);

export function FAQSidebar() {
    const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const router = useRouter();

    const categories = Object.keys(groupedFAQs);
    const displayFAQs = selectedCategory ? groupedFAQs[selectedCategory] : mockFAQs;
    
    const handleFAQClick = (faq: typeof mockFAQs[0], e: React.MouseEvent) => {
        // If clicking on the expand/collapse area, just toggle expansion
        const isExpandClick = (e.target as HTMLElement).closest('.expand-trigger');
        if (isExpandClick) {
            setExpandedFAQ(faq.id === expandedFAQ ? null : faq.id);
            return;
        }
        
        // Otherwise, navigate to ask-all page with the question
        router.push(`/docs/ask-all?q=${encodeURIComponent(faq.question)}`);
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 py-3 border-b bg-background">
                <div className="flex items-center gap-2 mb-1">
                    <BookOpen className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">
                        Frequently Asked Questions
                    </h3>
                </div>
                <p className="text-xs text-muted-foreground">
                    Quick answers to common queries
                </p>
            </div>

            {/* Category Filter */}
            <div className="px-4 py-2 border-b bg-muted/20">
                <ScrollArea className="w-full" orientation="horizontal">
                    <div className="flex gap-1">
                        <Button
                            variant={selectedCategory === null ? "secondary" : "ghost"}
                            size="sm"
                            className="h-7 px-2 text-xs whitespace-nowrap"
                            onClick={() => setSelectedCategory(null)}
                        >
                            All ({mockFAQs.length})
                        </Button>
                        {categories.map((category) => (
                            <Button
                                key={category}
                                variant={selectedCategory === category ? "secondary" : "ghost"}
                                size="sm"
                                className="h-7 px-2 text-xs whitespace-nowrap"
                                onClick={() => setSelectedCategory(category)}
                            >
                                {category} ({groupedFAQs[category].length})
                            </Button>
                        ))}
                    </div>
                </ScrollArea>
            </div>

            {/* FAQ List */}
            <ScrollArea className="flex-1">
                <div className="p-4 space-y-2">
                    {displayFAQs.map((faq) => (
                        <Card
                            key={faq.id}
                            className="p-3 hover:bg-accent/30 transition-all duration-200"
                        >
                            <div className="flex items-start gap-2">
                                <HelpCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <div 
                                        className="flex items-start justify-between gap-2 cursor-pointer"
                                        onClick={() => setExpandedFAQ(faq.id === expandedFAQ ? null : faq.id)}
                                    >
                                        <h4 
                                            className="text-sm font-medium text-foreground pr-2 hover:text-primary transition-colors cursor-pointer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleFAQClick(faq, e);
                                            }}
                                        >
                                            {faq.question}
                                        </h4>
                                        <ChevronRight
                                            className={`h-4 w-4 text-muted-foreground transition-transform flex-shrink-0 expand-trigger ${
                                                expandedFAQ === faq.id ? 'rotate-90' : ''
                                            }`}
                                        />
                                    </div>
                                    <div className="flex items-center gap-2 mt-1.5">
                                        <Badge variant="outline" className="text-xs h-5">
                                            {faq.category}
                                        </Badge>
                                        {faq.sopRef && (
                                            <span className="text-xs text-muted-foreground">
                                                {faq.sopRef}
                                            </span>
                                        )}
                                    </div>
                                    {expandedFAQ === faq.id && (
                                        <div className="mt-3 pt-3 border-t">
                                            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                                                {faq.answer}
                                            </p>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-7 px-3 text-xs w-full"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleFAQClick(faq, e);
                                                }}
                                            >
                                                Ask this question
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            </ScrollArea>

            {/* Footer Action */}
            <div className="p-4 border-t bg-background">
                <Button
                    variant="outline"
                    size="sm"
                    className="w-full h-8"
                    onClick={() => router.push('/docs/faqs')}
                >
                    View All FAQs
                </Button>
            </div>
        </div>
    );
}