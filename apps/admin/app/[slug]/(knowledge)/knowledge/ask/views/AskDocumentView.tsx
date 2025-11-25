'use client';

import { useMemo } from 'react';
import { HeaderV2, IQPanelView, Card, useIqPanel } from '@synteraiq/design-system';
import { MessageSquare, FileText, Eye, Download, ZoomIn, ZoomOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/features/platform/common/hooks/useSmartNavigation';

interface AskDocumentViewProps {
    documentId: string;
}

export function AskDocumentView({ documentId }: AskDocumentViewProps) {
    const router = useRouter();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
    const { SidebarButton } = useIqPanel();
    
    // Mock document data - in real app, fetch based on documentId
    const documentData = {
        id: documentId,
        title: 'CapEx Proposal Guidelines 2024',
        category: 'Documentation',
        description: 'Comprehensive guidelines for creating and submitting capital expenditure proposals for 2024.',
        lastUpdated: '2 hours ago'
    };

    const quickActions = [
        {
            id: 'summarize',
            label: 'Summarize Document',
            userPrompt: `Summarize the key points from ${documentData.title}`
        },
        {
            id: 'explain',
            label: 'Explain Concepts',
            userPrompt: `Explain the main concepts in ${documentData.title}`
        },
        {
            id: 'questions',
            label: 'Ask Questions',
            userPrompt: `I have questions about ${documentData.title}`
        },
        {
            id: 'examples',
            label: 'Show Examples',
            userPrompt: `Show me examples from ${documentData.title}`
        }
    ];

    const DocumentViewer = () => (
        <div className="h-full flex flex-col">
            {/* Document Viewer Header */}
            <div className="p-3 border-b border-border">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-foreground">Document Viewer</h3>
                    <div className="flex items-center gap-1">
                        <button className="p-1.5 hover:bg-muted rounded" title="Zoom Out">
                            <ZoomOut className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                        <button className="p-1.5 hover:bg-muted rounded" title="Zoom In">
                            <ZoomIn className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                        <button className="p-1.5 hover:bg-muted rounded" title="Download">
                            <Download className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                    </div>
                </div>
                <div className="text-xs text-muted-foreground">
                    {documentData.title}
                </div>
            </div>
            
            {/* Document Preview Area */}
            <div className="flex-1 p-3">
                <div className="h-full bg-muted/30 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center text-center space-y-3 py-8">
                    <div className="p-3 bg-background rounded-full">
                        <FileText className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">Document Preview</p>
                        <p className="text-xs text-muted-foreground max-w-[180px]">
                            Document viewer will display the content here once implemented
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Eye className="h-3.5 w-3.5" />
                        <span>PDF Viewer Placeholder</span>
                    </div>
                </div>
            </div>
            
            {/* Document Info */}
            <div className="p-3 border-t border-border bg-muted/20">
                <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Pages:</span>
                        <span className="text-foreground">24</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Size:</span>
                        <span className="text-foreground">2.4 MB</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Type:</span>
                        <span className="text-foreground">PDF</span>
                    </div>
                </div>
            </div>
        </div>
    );

    // Memoize sidebarTabs to prevent infinite re-renders
    // IQPanelView's useEffect depends on sidebarTabs, so creating new array on every render causes loops
    const sidebarTabs = useMemo(() => [
        { id: 'document', label: 'Document', component: <DocumentViewer /> },
        { id: 'history', label: 'History', component: <div>Chat History Sidebar</div> },
    ], []);

    return (
        <IQPanelView
            quickActions={quickActions}
            sidebarTabs={sidebarTabs}
            inputPlaceholder={`Ask questions about ${documentData.title}...`}
        >
            <HeaderV2
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
                rightElements={<SidebarButton />}
            />

            <div className="px-4 py-1 space-y-4 max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-4">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <MessageSquare className="h-6 w-6 text-blue-600" />
                        <h1 className="text-xl font-semibold text-foreground">Ask Document - DocumentIQ</h1>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Get instant answers from your document using AI
                    </p>
                </div>

                {/* Document Info Card */}
                <Card className="p-4">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-sm font-semibold text-foreground mb-1">
                                {documentData.title}
                            </h3>
                            <p className="text-xs text-muted-foreground mb-2">
                                {documentData.description}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span className="bg-primary/10 text-primary px-2 py-1 rounded">
                                    {documentData.category}
                                </span>
                                <span>Updated {documentData.lastUpdated}</span>
                                <span>Document ID: {documentData.id}</span>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Suggested Questions */}
                <div className="space-y-3">
                    <h2 className="text-base font-semibold text-foreground">Suggested Questions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {[
                            "What are the key requirements for CapEx proposals?",
                            "How do I calculate ROI for my proposal?",
                            "What approval workflow should I follow?",
                            "Are there any budget limitations I should know about?"
                        ].map((question, idx) => (
                            <Card
                                key={idx}
                                className="p-3 hover:shadow-md transition-shadow cursor-pointer hover:bg-muted/50"
                            >
                                <p className="text-sm text-foreground">{question}</p>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Getting Started Guide */}
                <Card className="p-4 bg-muted/30">
                    <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        How to get started
                    </h3>
                    <ul className="text-xs text-muted-foreground space-y-1">
                        <li>• Type your question in the input field below</li>
                        <li>• Use the suggested questions above for quick starts</li>
                        <li>• Ask for summaries, explanations, or specific details</li>
                        <li>• Reference specific sections or topics from the document</li>
                    </ul>
                </Card>
            </div>
        </IQPanelView>
    );
}