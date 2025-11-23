'use client';

import { useFetchKnowledgeDocuments } from '@/src/features/platform/knowledge/api/useFetchKnowledgeDocuments';
import { useFetchAllFAQs } from '@/src/features/platform/knowledge/api/useFetchAllFAQs';
import { SizeToggle } from '@/src/features/platform/common/ui/SizeMode/SizeModeToggler';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  PanelItem,
  PanelContent,
  PanelHeader,
  PanelWrapper,
  Panel,
  usePanelContext,
} from '@synteraiq/design-system';
import { User, LogOut, FolderTree, MessageSquare, HelpCircle, FileText, Book } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AGLTopicsSidebar } from '../components/AGLTopicsSidebar';
import { SegsChat, SegsChatHandle } from '../components/SegsChat';
import { SegsFAQSidebar } from '../components/SegsFAQSidebar';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { useWorkspaceContext } from '@/src/features/platform/workspace/hooks/useWorkspaceContext';
import { TopicItemWithDocuments } from '@/src/features/platform/knowledge/model/types';
import { DEFAULT_MANUAL_TAG } from '@/src/features/platform/knowledge/model/constants';
import React from 'react';

interface AskSegsViewProps {
  slug: string;
}

export function AskSegsView({ slug }: AskSegsViewProps) {

  return (
    <PanelWrapper defaultPanelId="chat">
      <AskSegsComponent slug={slug} />
    </PanelWrapper>
  )

}

function AskSegsComponent({ slug }: AskSegsViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { currentDepartment } = useWorkspaceContext();
  const [selectedTopics, setSelectedTopics] = useState<TopicItemWithDocuments[]>([]);
  const [documentIds, setDocumentIds] = useState<string[]>([]);
  const chatRef = useRef<SegsChatHandle>(null);

  const { setActivePanelId } = usePanelContext();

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
    setActivePanelId('chat');
  };

  return (
    <Panel variant="default">
      <PanelHeader className="border-b">
        <div className="flex flex-col lg:flex-row items-center justify-between px-4 sm:px-6 py-3 gap-3 lg:gap-4">
          {/* Top row on mobile, Left section on desktop: Logo */}
          <div className="flex items-center justify-between w-full lg:w-auto">
            {/* GMR and GEMS Logos */}
            <div className="flex items-center gap-2 sm:gap-3">
              <Image
                src="/GMRLogo.png"
                alt="GMR Logo"
                width={60}
                height={30}
                className="object-contain w-12 h-6 sm:w-16 sm:h-8 lg:w-20 lg:h-10"
              />
              <div className="pl-2 sm:pl-3 border-l-2 border-gray-300">
                <Image
                  src="/GEMSLogo.png"
                  alt="GEMS Logo"
                  width={60}
                  height={30}
                  className="object-contain py-0"
                />
              </div>
            </div>

            {/* Mobile: User controls on same row as logo */}
            <div className="flex lg:hidden items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 px-2">
                    <User className="w-4 h-4" />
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
              <SizeToggle />
            </div>
          </div>

          {/* Center Section: Navigation Menu - Hidden on mobile, centered on desktop */}
          <nav className="hidden lg:flex items-center gap-4">
            <a
              href={`/${slug}/knowledge/sop-libraries`}
              className="text-sm font-medium text-primary hover:text-primary/80 hover:underline transition-colors flex items-center gap-1.5 cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                router.push(`/${slug}/knowledge/sop-libraries`);
              }}
            >
              <FileText className="w-3.5 h-3.5" />
              SOP Library
            </a>
            <a
              href={`/${slug}/knowledge/manuals`}
              className="text-sm font-medium text-primary hover:text-primary/80 hover:underline transition-colors flex items-center gap-1.5 cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                router.push(`/${slug}/knowledge/manuals`);
              }}
            >
              <Book className="w-3.5 h-3.5" />
              Manuals
            </a>
          </nav>

          {/* Right Section: User Info and Size Toggle - Desktop only */}
          <div className="hidden lg:flex items-center gap-4">
            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 px-2">
                  <User className="w-4 h-4 mr-1" />
                  <span className="text-xs">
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
      </PanelHeader>

      {/* Left Panel - Topics Sidebar */}
      <PanelItem id="topics" size="w-80" icon={FolderTree} label="Topics">
        <PanelContent className="p-0">
          <AGLTopicsSidebar onTopicsChange={setSelectedTopics} />
        </PanelContent>
      </PanelItem>

      {/* Center Panel - Chat Area */}
      <PanelItem id="chat" icon={MessageSquare} label="Ask SEGS">
        <PanelContent className="p-0">
          <SegsChat
            ref={chatRef}
            selectedTopics={selectedTopics.map(t => t.label)}
            documentIds={documentIds}
            manualIds={manualDocumentIds}
            documentsData={documentsData}
            workspaceId={slug}
          />
        </PanelContent>
      </PanelItem>

      {/* Right Panel - FAQ Sidebar */}
      <PanelItem id="faq" size="w-80" icon={HelpCircle} label="FAQ">
        <PanelContent className="p-0">
          <SegsFAQSidebar
            faqs={faqsData?.faqs || []}
            isLoading={faqsLoading}
            onFAQClick={handleFAQClick}
          />
        </PanelContent>
      </PanelItem>
    </Panel>
  );
}
