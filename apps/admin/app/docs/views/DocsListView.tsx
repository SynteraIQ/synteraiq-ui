'use client';

import { HeaderV2, IQPanelView, Card, useIqPanel, Button, FileUpload } from '@synteraiq/design-system';
import { BookOpen, FileText, Search, Tag, Clock, Star, MessageSquare, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

export function DocsListView() {
    const router = useRouter();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
    const { SidebarButton } = useIqPanel();

    const handleFilesSelected = (files: File[]) => {
        console.log('Selected files:', files);
        // You can add file processing logic here
    };

    const handleFileUpload = async (files: any[]) => {
        console.log('Uploading files:', files);
        // Simulate upload delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        // You can add actual upload logic here
        console.log('Upload completed!');
    };

    const handleFileRemove = (fileId: string) => {
        console.log('Removing file:', fileId);
        // You can add file removal logic here
    };

    // Documentation categories
    const categories = [
        {
            title: 'Documentation',
            description: 'Technical guides and API docs',
            icon: <FileText className="h-5 w-5" />,
            count: '24 articles',
            updated: '2 hours ago'
        },
        {
            title: 'Best Practices',
            description: 'Industry standards and guidelines',
            icon: <Star className="h-5 w-5" />,
            count: '18 articles',
            updated: '1 day ago'
        },
        {
            title: 'Templates',
            description: 'Ready-to-use proposal templates',
            icon: <Tag className="h-5 w-5" />,
            count: '12 templates',
            updated: '3 days ago'
        },
        {
            title: 'FAQs',
            description: 'Frequently asked questions',
            icon: <Search className="h-5 w-5" />,
            count: '45 questions',
            updated: '5 hours ago'
        }
    ];

    // Recent articles
    const recentArticles = [
        {
            id: 'capex-guidelines-2024',
            title: 'CapEx Proposal Guidelines 2024',
            category: 'Documentation',
            views: 234,
            updated: '2 hours ago'
        },
        {
            id: 'budget-approval-workflow',
            title: 'Budget Approval Workflow',
            category: 'Best Practices',
            views: 189,
            updated: '5 hours ago'
        },
        {
            id: 'it-infrastructure-template',
            title: 'IT Infrastructure Template',
            category: 'Templates',
            views: 156,
            updated: '1 day ago'
        },
        {
            id: 'roi-calculation-methods',
            title: 'ROI Calculation Methods',
            category: 'Documentation',
            views: 142,
            updated: '2 days ago'
        }
    ];

    const quickActions = [
        {
            id: 'search-docs',
            label: 'Search Documentation',
            userPrompt: 'Search documentation'
        },
        {
            id: 'best-practices',
            label: 'Show Best Practices',
            userPrompt: 'Show best practices for CapEx proposals'
        },
        {
            id: 'templates',
            label: 'Browse Templates',
            userPrompt: 'Show available templates'
        },
        {
            id: 'help',
            label: 'Get Help',
            userPrompt: 'How do I create a proposal?'
        }
    ];

    const sidebarTabs = [
        { id: 'categories', label: 'Categories', component: <div>Categories Sidebar</div> },
        { id: 'search', label: 'Search', component: <div>Search Sidebar</div> },
    ];

    return (
        <IQPanelView
            quickActions={quickActions}
            sidebarTabs={sidebarTabs}
            inputPlaceholder="Search documentation, ask questions, or explore guides..."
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
                        <BookOpen className="h-6 w-6 text-blue-600" />
                        <h1 className="text-xl font-semibold text-foreground">Docs IQ</h1>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Intelligent document management and search
                    </p>
                </div>

                {/* Search Bar */}
                <Card className="p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search articles, templates, and documentation..."
                            className="w-full pl-10 pr-4 py-2 bg-background border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                </Card>

                {/* File Upload Section */}
                <Card className="p-4">
                    <div className="flex items-center gap-2 mb-4">
                        <Upload className="h-5 w-5 text-primary" />
                        <h2 className="text-base font-semibold text-foreground">Upload Documents</h2>
                    </div>
                    <FileUpload
                        onFilesSelected={handleFilesSelected}
                        onFileRemove={handleFileRemove}
                        onUpload={handleFileUpload}
                        acceptedFileTypes={['.pdf', '.doc', '.docx', '.txt', '.md', '.ppt', '.pptx', '.xls', '.xlsx']}
                        maxFileSize={50 * 1024 * 1024} // 50MB
                        maxFiles={10}
                        multiple={true}
                    />
                </Card>

                {/* Categories Grid */}
                <div className="space-y-3">
                    <h2 className="text-base font-semibold text-foreground">Categories</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                        {categories.map((category, idx) => (
                            <Card
                                key={idx}
                                className="p-4 hover:shadow-md transition-shadow cursor-pointer"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        {category.icon}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-sm font-semibold text-foreground mb-1">
                                            {category.title}
                                        </h3>
                                        <p className="text-xs text-muted-foreground mb-2">
                                            {category.description}
                                        </p>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-primary font-medium">
                                                {category.count}
                                            </span>
                                            <span className="text-muted-foreground flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {category.updated}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Recent Articles */}
                <div className="space-y-3">
                    <h2 className="text-base font-semibold text-foreground">Recent Articles</h2>
                    <Card className="divide-y">
                        {recentArticles.map((article, idx) => (
                            <div
                                key={idx}
                                className="p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <h3 className="text-sm font-medium text-foreground mb-1">
                                            {article.title}
                                        </h3>
                                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                            <span className="inline-flex items-center gap-1">
                                                <Tag className="h-3 w-3" />
                                                {article.category}
                                            </span>
                                            <span>{article.views} views</span>
                                            <span>{article.updated}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 px-2 text-xs"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                router.push(`/docs/ask/${article.id}`);
                                            }}
                                        >
                                            <MessageSquare className="h-3 w-3 mr-1" />
                                            Ask
                                        </Button>
                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </Card>
                </div>

                {/* Popular Topics */}
                <div className="space-y-3">
                    <h2 className="text-base font-semibold text-foreground">Popular Topics</h2>
                    <div className="flex flex-wrap gap-2">
                        {['CapEx Approval', 'Budget Planning', 'ROI Analysis', 'Workflow Automation', 
                          'Proposal Templates', 'Compliance', 'Best Practices', 'FAQs'].map((topic) => (
                            <button
                                key={topic}
                                className="px-3 py-1.5 bg-secondary text-secondary-foreground rounded-full text-xs hover:bg-secondary/80 transition-colors"
                            >
                                {topic}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </IQPanelView>
    );
}