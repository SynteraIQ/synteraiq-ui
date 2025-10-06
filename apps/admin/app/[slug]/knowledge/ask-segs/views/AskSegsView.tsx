'use client';

import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { useFetchAllFAQs } from '@/src/features/knowledge/api/useFetchAllFAQs';
import { SizeToggle } from '@/src/features/size-mode/ui/SizeModeToggler';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@synteraiq/design-system';
import { User, LogOut } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AGLTopicsSidebar } from '../components/AGLTopicsSidebar';
import { SegsChat, SegsChatHandle } from '../components/SegsChat';
import { SegsFAQSidebar } from '../components/SegsFAQSidebar';
import { useAuth } from '@/src/providers/AuthContext';
import { useWorkspaceContext } from '@/src/features/workspace/hooks/useWorkspaceContext';
import { TopicItemWithDocuments } from '@/src/features/knowledge/model/types';
import { DEFAULT_MANUAL_TAG } from '@/src/features/knowledge/model/constants';

interface AskSegsViewProps {
  slug: string;
}

export function AskSegsView({ slug }: AskSegsViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { currentDepartment } = useWorkspaceContext();
  const [selectedTopics, setSelectedTopics] = useState<TopicItemWithDocuments[]>([]);
  const [documentIds, setDocumentIds] = useState<string[]>([]);
  const chatRef = useRef<SegsChatHandle>(null);

  const handleLogout = async () => {
    try {
      router.push('/auth/signin');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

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
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* GMR/GEMS Header */}
      <header className="bg-white border-b px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Left Section: Logo */}
          <div className="flex items-center gap-4">
            {/* GMR and GEMS Logos */}
            <div className="flex items-center">
              <Image
                src="/GMRLogo.png"
                alt="GMR Logo"
                width={80}
                height={40}
                className="object-contain"
              />
              <div className="ml-3 pl-3 border-l-2 border-gray-300">
                <Image
                  src="/GEMSLogo.png"
                  alt="GEMS Logo"
                  width={80}
                  height={40}
                  className="object-contain"
                />
              </div>
            </div>
          </div>

          {/* Center Section: Navigation Menu */}
          <nav className="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-6">
            <Button
              variant="ghost"
              size="sm"
              className="text-sm font-medium hover:text-primary"
              onClick={() => router.push(`/${slug}/knowledge/sop-libraries`)}
            >
              SOP Libraries
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-sm font-medium hover:text-primary"
              onClick={() => router.push(`/${slug}/knowledge/manuals`)}
            >
              Manuals
            </Button>
            {/* <Button variant="ghost" size="sm" className="text-sm font-medium hover:text-primary"> */}
            {/*   Recent Issues */}
            {/* </Button> */}
            {/* <Button variant="ghost" size="sm" className="text-sm font-medium hover:text-primary"> */}
            {/*   Profile */}
            {/* </Button> */}
          </nav>

          {/* Right Section: User Info and Size Toggle */}
          <div className="flex items-center gap-4">
            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 px-2">
                  <User className="w-4 h-4 mr-1" />
                  <span className="text-xs hidden sm:inline">
                    {user ? `${user.first_name} ${user.last_name}` : 'User'}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem disabled className="text-xs text-muted-foreground">
                  {user?.email}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Size Mode Toggle */}
            <SizeToggle />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Unified Header Row */}
        <div className="flex border-b bg-background">
          {/* Left Header - Department */}
          <div className="w-80 px-4 py-3 border-r">
            <div className="bg-amber-100 text-amber-700 px-4 py-1.5 text-sm font-medium rounded-full hover:bg-amber-200 transition-colors text-center">
              {currentDepartment?.name || 'Department'}
            </div>
          </div>

          {/* Center Header - Ask SEGS */}
          <div className="flex-1 px-6 py-4">
            <h2 className="text-lg font-semibold text-foreground text-center">Ask SEGS</h2>
          </div>

          {/* Right Header - FAQ */}
          <div className="w-80 px-4 py-3 border-l flex items-center justify-center">
            <h3 className="text-sm font-semibold text-foreground text-center">
              Frequently Asked Questions
            </h3>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar - Topics */}
          <div className="w-80 border-r bg-background">
            <AGLTopicsSidebar onTopicsChange={setSelectedTopics} />
          </div>

          {/* Center - Chat Area */}
          <div className="flex-1 flex flex-col">
            <SegsChat
              ref={chatRef}
              selectedTopics={selectedTopics.map(t => t.label)}
              documentIds={documentIds}
              manualIds={manualDocumentIds}
              documentsData={documentsData}
            />
          </div>

          {/* Right Sidebar - FAQ */}
          <div className="w-80 border-l bg-background">
            <SegsFAQSidebar
              faqs={faqsData?.faqs || []}
              isLoading={faqsLoading}
              onFAQClick={handleFAQClick}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
