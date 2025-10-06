'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Button, Badge } from '@synteraiq/design-system';
import { User, Menu, X, MessageSquare, BookOpen, HelpCircle, Home } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { useFetchAllFAQs } from '@/src/features/knowledge/api/useFetchAllFAQs';
import { AGLTopicsSidebar } from '../components/AGLTopicsSidebar';
import { SegsChatMobile, SegsChatMobileHandle } from '../components/SegsChatMobile';
import { SegsFAQSidebar } from '../components/SegsFAQSidebar';
import { cn } from '@synteraiq/design-system';
import { useWorkspaceContext } from '@/src/features/workspace/hooks/useWorkspaceContext';
import { TopicItemWithDocuments } from '@/src/features/knowledge/model/types';
import { DEFAULT_MANUAL_TAG } from '@/src/features/knowledge/model/constants';

interface AskSegsViewMobileProps {
  slug: string;
}

type TabValue = 'topics' | 'chat' | 'faqs';

export function AskSegsViewMobile({ slug }: AskSegsViewMobileProps) {
  const router = useRouter();
  const { currentDepartment } = useWorkspaceContext();
  const [selectedTopics, setSelectedTopics] = useState<TopicItemWithDocuments[]>([]);
  const [documentIds, setDocumentIds] = useState<string[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabValue>('chat');
  const chatRef = useRef<SegsChatMobileHandle>(null);

  // Fetch AGL-related documents
  const { data: documentsData } = useFetchKnowledgeDocuments({
    page: 1,
    page_size: 100,
    status_filter: 'published'
  });

  const manualDocumentIds = useMemo(() => {
    if (!documentsData?.documents) return [];
    return documentsData.documents.filter(doc => doc.tags.includes(DEFAULT_MANUAL_TAG)).map(doc => doc.id);
  }, [documentsData]);

  // Fetch FAQs with selected topics as filters
  const { data: faqsData, isLoading: faqsLoading } = useFetchAllFAQs({
    filter_topics: selectedTopics.map(t => t.label)
  });

  // Filter document IDs based on selected topics (excluding manual IDs)
  useEffect(() => {
    if (documentsData?.documents) {
      if (selectedTopics.length === 0) {
        // No topics selected → send all document IDs except manuals
        const allDocIds = documentsData.documents.map(doc => doc.id);
        const filteredDocIds = allDocIds.filter(id => !manualDocumentIds.includes(id));
        setDocumentIds(filteredDocIds);
      } else {
        // Topics selected → extract document IDs from selected topics and remove duplicates & manuals
        const topicDocumentIds = selectedTopics.flatMap(topic => topic.document_ids);
        const uniqueDocumentIds = Array.from(new Set(topicDocumentIds));
        const filteredDocIds = uniqueDocumentIds.filter(id => !manualDocumentIds.includes(id));
        setDocumentIds(filteredDocIds);
      }
    }
  }, [documentsData, selectedTopics, manualDocumentIds]);

  const handleFAQClick = (question: string) => {
    // Send the FAQ question to the chat
    if (chatRef.current) {
      chatRef.current.sendMessage(question);
      // On mobile, switch to chat tab after FAQ click
      setActiveTab('chat');
    }
  };

  const handleNavigateDesktop = () => {
    router.push(`/${slug}/knowledge/ask-segs`);
  };

  // Tab configuration
  const tabs: { value: TabValue; label: string; icon: React.ReactNode }[] = [
    { value: 'topics', label: 'Topics', icon: <BookOpen className="h-4 w-4" /> },
    { value: 'chat', label: 'Chat', icon: <MessageSquare className="h-4 w-4" /> },
    { value: 'faqs', label: 'FAQs', icon: <HelpCircle className="h-4 w-4" /> }
  ];

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Mobile Header */}
      <header className="bg-white border-b px-4 py-2">
        <div className="flex items-center justify-between">
          {/* Left Section: Logo and Menu */}
          <div className="flex items-center gap-2">
            {/* Hamburger Menu */}
            <Button
              variant="ghost"
              size="sm"
              className="p-1"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>

            {/* Smaller Logos for Mobile */}
            <div className="flex items-center">
              <Image
                src="/GMRLogo.png"
                alt="GMR"
                width={50}
                height={25}
                className="object-contain"
              />
              <div className="ml-1.5 pl-1.5 border-l border-gray-300">
                <Image
                  src="/GEMSLogo.png"
                  alt="GEMS"
                  width={50}
                  height={25}
                  className="object-contain"
                />
              </div>
            </div>
          </div>

          {/* Right Section - User and Desktop Link */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs p-1"
              onClick={handleNavigateDesktop}
              title="Switch to Desktop View"
            >
              <Home className="h-4 w-4" />
            </Button>
            <User className="h-4 w-4 text-gray-600" />
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="mt-3 py-2 border-t animate-slide-down">
            <div className="flex flex-col gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  router.push(`/${slug}/knowledge/sop-libraries`);
                }}
              >
                📚 SOP Libraries
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  router.push(`/${slug}/knowledge/manuals`);
                }}
              >
                📖 Manuals
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  // Navigate to Recent Issues
                }}
              >
                ⚠️ Recent Issues
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  // Navigate to Profile
                }}
              >
                👤 Profile
              </Button>
              <div className="border-t pt-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-center text-sm"
                  onClick={handleNavigateDesktop}
                >
                  🖥️ Desktop View
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Page Title */}
        <div className="px-4 py-2 bg-gradient-to-r from-amber-100 to-amber-50 text-amber-700">
          <h2 className="text-base font-semibold text-center">Ask SEGS</h2>
          <p className="text-xs text-center opacity-90">{currentDepartment?.name || 'Department'}</p>
        </div>

        {/* Mobile Tab Navigation */}
        <div className="flex-1 flex flex-col">
          {/* Tab Headers */}
          <div className="grid grid-cols-3 border-b bg-background">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 py-2 px-1 transition-colors',
                  'hover:bg-muted/50 focus:outline-none focus:bg-muted/50',
                  activeTab === tab.value
                    ? 'bg-background border-b-2 border-primary text-primary'
                    : 'text-muted-foreground'
                )}
              >
                {tab.icon}
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content - Relative positioned container for absolute chat overlay */}
          <div className="flex-1 overflow-hidden relative">
            {/* Topics Tab - Conditionally rendered */}
            {activeTab === 'topics' && (
              <div className="h-full flex flex-col h-[70vh]">
                <div className="px-4 py-3 bg-muted/30 border-b">
                  <p className="text-xs text-muted-foreground">
                    Select topics to filter FAQs and improve chat responses
                  </p>
                  {selectedTopics.length > 0 && (
                    <Badge variant="secondary" className="mt-2 text-xs">
                      {selectedTopics.length} topic{selectedTopics.length !== 1 ? 's' : ''} selected
                    </Badge>
                  )}
                </div>
                <div className="flex-1 overflow-auto">
                  <AGLTopicsSidebar onTopicsChange={setSelectedTopics} />
                </div>
              </div>
            )}

            {/* FAQs Tab - Conditionally rendered */}
            {activeTab === 'faqs' && (
              <div className="h-full flex flex-col h-[70vh]">
                {selectedTopics.length > 0 && (
                  <div className="px-4 py-3 bg-muted/30 border-b flex-shrink-0">
                    <p className="text-xs text-muted-foreground">
                      Showing FAQs for {selectedTopics.length} selected topic{selectedTopics.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                )}
                <div className="flex-1 min-h-0 h-0">
                  <SegsFAQSidebar
                    faqs={faqsData?.faqs || []}
                    isLoading={faqsLoading}
                    selectedTopics={selectedTopics.map(t => t.label)}
                    onFAQClick={handleFAQClick}
                  />
                </div>
              </div>
            )}

            {/* Chat Tab - Always mounted, positioned absolutely */}
            <div
              className={cn(
                "absolute inset-0 bg-background transition-transform duration-200",
                activeTab === 'chat' ? "translate-x-0" : "translate-x-full"
              )}
            >
              <SegsChatMobile
                ref={chatRef}
                selectedTopics={selectedTopics.map(t => t.label)}
                documentIds={documentIds}
                manualIds={manualDocumentIds}
                documentsData={documentsData}
              />
            </div>
          </div>

          {/* Bottom Navigation Hint */}
          <div className="px-4 py-2 bg-muted/30 border-t safe-area-bottom">
            <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
              <span>💡 Tip: Select topics first for better results</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}