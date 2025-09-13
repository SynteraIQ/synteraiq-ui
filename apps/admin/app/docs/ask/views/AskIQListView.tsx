'use client';

import { HeaderV2, IQPanelView, Card, useIqPanel, Button, Skeleton, Badge, ScrollArea, Input } from '@synteraiq/design-system';
import { FileText, Clock, MessageSquare, AlertCircle, Search, Eye, ChevronRight, HelpCircle, Hash, Users, TrendingUp, BookOpen, FileQuestion, Calendar } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { formatDistanceToNow } from 'date-fns';
import { useState, useEffect } from 'react';
import type { DocumentType, DocumentStatus } from '@/src/features/knowledge/model/types';
import { documentTypeConfig } from '@/src/features/knowledge/utils/document-type-utils';

import { Shield, Activity, Wrench, AlertTriangle, Zap, Settings, FileCheck, Lightbulb } from 'lucide-react';

// Derived topics from AGL SOPs
const mockTopics = [
    { id: 1, name: 'ATC Communication & Coordination', count: 15, icon: <MessageSquare className="h-4 w-4" /> },
    { id: 2, name: 'Runway & Taxiway Lighting', count: 28, icon: <Lightbulb className="h-4 w-4" /> },
    { id: 3, name: 'Maintenance Procedures', count: 35, icon: <Wrench className="h-4 w-4" /> },
    { id: 4, name: 'Safety & Risk Assessment', count: 22, icon: <Shield className="h-4 w-4" /> },
    { id: 5, name: 'Calibration & Testing', count: 18, icon: <Activity className="h-4 w-4" /> },
    { id: 6, name: 'Low Visibility Operations', count: 12, icon: <Eye className="h-4 w-4" /> },
    { id: 7, name: 'Asset Management', count: 8, icon: <Settings className="h-4 w-4" /> },
    { id: 8, name: 'Emergency Procedures', count: 14, icon: <AlertTriangle className="h-4 w-4" /> },
    { id: 9, name: 'Inspection & Monitoring', count: 19, icon: <FileCheck className="h-4 w-4" /> },
    { id: 10, name: 'Electrical Systems', count: 24, icon: <Zap className="h-4 w-4" /> },
];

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

// Helper function to get status badge styling
function getStatusBadgeConfig(status: DocumentStatus) {
    switch (status) {
        case 'ready':
            return { label: 'Ready', className: 'bg-green-100 text-green-700' };
        case 'processing':
        case 'parsing':
        case 'chunking':
        case 'embedding':
        case 'indexing':
            return { label: 'Processing', className: 'bg-yellow-100 text-yellow-700' };
        case 'draft':
            return { label: 'Draft', className: 'bg-gray-100 text-gray-700' };
        case 'error':
            return { label: 'Error', className: 'bg-red-100 text-red-700' };
        default:
            return { label: status, className: 'bg-gray-100 text-gray-700' };
    }
}

export function AskIQListView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
    const { SidebarButton } = useIqPanel();

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
    const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
    
    // Fetch all documents for browsing
    const { data: documentsData, isLoading, error, refetch } = useFetchKnowledgeDocuments({
        page: 1,
        page_size: 50,
    });

    // Filter documents based on search query
    const filteredDocuments = documentsData?.documents?.filter(doc => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            doc.title?.toLowerCase().includes(query) ||
            doc.tags?.some(tag => tag.toLowerCase().includes(query))
        );
    }) || [];

    // Auto-refresh periodically
    useEffect(() => {
        const interval = setInterval(() => {
            refetch();
        }, 10000);
        return () => clearInterval(interval);
    }, [refetch]);

    const quickActions = [
        {
            id: 'recent',
            label: 'Show Recent Documents',
            userPrompt: 'Show me the most recent documents'
        },
        {
            id: 'search',
            label: 'Search Documents',
            userPrompt: 'Help me find a specific document'
        },
        {
            id: 'help',
            label: 'Get Help',
            userPrompt: 'How do I ask questions about documents?'
        }
    ];

    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder="Ask questions about your documents..."
        >
            <HeaderV2
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
                rightElements={<SidebarButton />}
            />

            {/* Main Container with Three Columns */}
            <div className="flex h-[calc(100vh-280px)] bg-background overflow-hidden">
                {/* Left Sidebar - Topics */}
                <div className="w-72 border-r bg-muted/10 flex flex-col h-full flex-shrink-0 overflow-hidden">
                    <div className="p-4 border-b flex-shrink-0">
                        <h2 className="text-sm font-semibold text-foreground mb-1">Topics</h2>
                        <p className="text-xs text-muted-foreground">Browse by category</p>
                    </div>
                    <div className="flex-1 overflow-y-auto overflow-x-hidden">
                        <div className="p-3 space-y-1">
                            {mockTopics.map((topic) => (
                                <Button
                                    key={topic.id}
                                    variant={selectedTopic === topic.id ? "secondary" : "ghost"}
                                    className="w-[calc(100%-8px)] justify-start h-auto py-2 px-3 text-left"
                                    onClick={() => setSelectedTopic(topic.id === selectedTopic ? null : topic.id)}
                                >
                                    <div className="flex items-center justify-between w-full gap-2">
                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                            <div className="flex-shrink-0">
                                                {topic.icon}
                                            </div>
                                            <span className="text-sm truncate block" title={topic.name}>
                                                {topic.name}
                                            </span>
                                        </div>
                                        <Badge variant="secondary" className="text-xs flex-shrink-0 ml-2">
                                            {topic.count}
                                        </Badge>
                                    </div>
                                </Button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Middle Section - Document List */}
                <div className="flex-1 flex flex-col h-full overflow-hidden">
                    {/* Search Bar */}
                    <div className="p-4 border-b bg-background flex-shrink-0">
                        <div className="relative max-w-2xl mx-auto">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Search documents by title, content, or tags..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 h-10"
                            />
                        </div>
                    </div>

                    {/* Document List */}
                    <div className="flex-1 overflow-y-auto overflow-x-hidden">
                        <div className="p-4">
                            {/* Results Header */}
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-medium text-foreground">
                                    {selectedTopic 
                                        ? `Documents in ${mockTopics.find(t => t.id === selectedTopic)?.name}`
                                        : 'All Documents'
                                    } ({filteredDocuments.length})
                                </h3>
                            </div>

                            {/* Loading State */}
                            {isLoading && (
                                <div className="space-y-2">
                                    {[...Array(5)].map((_, idx) => (
                                        <Card key={idx} className="p-4">
                                            <Skeleton className="h-4 w-3/4 mb-2" />
                                            <Skeleton className="h-3 w-1/2" />
                                        </Card>
                                    ))}
                                </div>
                            )}

                            {/* Error State */}
                            {error && (
                                <Card className="p-6">
                                    <div className="flex flex-col items-center justify-center text-center">
                                        <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                                        <p className="text-sm text-muted-foreground">
                                            Unable to load documents
                                        </p>
                                    </div>
                                </Card>
                            )}

                            {/* Document List Items */}
                            {!isLoading && !error && filteredDocuments && (
                                <div className="space-y-2">
                                    {filteredDocuments.length > 0 ? (
                                        filteredDocuments.map((document) => {
                                            const statusConfig = getStatusBadgeConfig(document.status as DocumentStatus);
                                            const typeConfig = documentTypeConfig[document.type as DocumentType] || documentTypeConfig.document;
                                            
                                            return (
                                                <Card
                                                    key={document.id}
                                                    className="p-4 hover:bg-accent/50 transition-colors cursor-pointer"
                                                    onClick={() => router.push(`/docs/${document.id}`)}
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <FileText className="h-5 w-5 text-primary mt-0.5" />
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-start justify-between gap-2">
                                                                <div className="flex-1">
                                                                    <h4 className="text-sm font-medium text-foreground line-clamp-1">
                                                                        {document.title}
                                                                    </h4>
                                                                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                                                        {document.description || 'No description available'}
                                                                    </p>
                                                                </div>
                                                                <Eye className="h-4 w-4 text-muted-foreground hover:text-primary" />
                                                            </div>
                                                            <div className="flex items-center gap-2 mt-2">
                                                                <Badge variant="outline" className="text-xs">
                                                                    {typeConfig.title}
                                                                </Badge>
                                                                <span className={`text-xs px-1.5 py-0.5 rounded ${statusConfig.className}`}>
                                                                    {statusConfig.label}
                                                                </span>
                                                                <span className="text-xs text-muted-foreground ml-auto">
                                                                    {formatDistanceToNow(new Date(document.created_at), { addSuffix: true })}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Card>
                                            );
                                        })
                                    ) : (
                                        <Card className="p-8">
                                            <div className="flex flex-col items-center justify-center text-center">
                                                <Search className="h-12 w-12 text-muted-foreground mb-3" />
                                                <p className="text-sm font-medium text-foreground mb-1">
                                                    No documents found
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Try adjusting your search terms or browse by topics
                                                </p>
                                            </div>
                                        </Card>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Sidebar - FAQs */}
                <div className="w-80 border-l bg-muted/10 flex flex-col h-full flex-shrink-0 overflow-hidden">
                    <div className="p-4 border-b flex-shrink-0">
                        <h2 className="text-sm font-semibold text-foreground mb-1">Frequently Asked Questions</h2>
                        <p className="text-xs text-muted-foreground">Quick answers to common queries</p>
                    </div>
                    <div className="flex-1 overflow-y-auto overflow-x-hidden">
                        <div className="p-4 space-y-3">
                            {mockFAQs.map((faq) => (
                                <Card 
                                    key={faq.id} 
                                    className="p-3 cursor-pointer hover:bg-accent/50 transition-colors"
                                    onClick={() => setExpandedFAQ(faq.id === expandedFAQ ? null : faq.id)}
                                >
                                    <div className="flex items-start gap-2">
                                        <HelpCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-sm font-medium text-foreground">
                                                    {faq.question}
                                                </h4>
                                                <ChevronRight 
                                                    className={`h-4 w-4 text-muted-foreground transition-transform ${
                                                        expandedFAQ === faq.id ? 'rotate-90' : ''
                                                    }`} 
                                                />
                                            </div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Badge variant="outline" className="text-xs">
                                                    {faq.category}
                                                </Badge>
                                                {(faq as any).sopRef && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {(faq as any).sopRef}
                                                    </span>
                                                )}
                                            </div>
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
                    <div className="p-4 border-t flex-shrink-0">
                        <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full"
                            onClick={() => router.push('/docs/faqs')}
                        >
                            View All FAQs
                        </Button>
                    </div>
                </div>
            </div>
        </IQPanelView>
    );
}