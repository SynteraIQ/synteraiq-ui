'use client';

import { useState, useEffect, useRef } from 'react';
import { Button, Badge } from '@synteraiq/design-system';
import { Monitor, Laptop, Smartphone, User, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { AGLTopicsSidebar } from '../components/AGLTopicsSidebar';
import { SegsChat, SegsChatHandle } from '../components/SegsChat';
import { SegsFAQSidebar } from '../components/SegsFAQSidebar';

interface AskSegsViewProps {
  slug: string;
}

type ViewportMode = 'desktop' | 'laptop' | 'mobile';

export function AskSegsView({ slug }: AskSegsViewProps) {
  const router = useRouter();
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [documentIds, setDocumentIds] = useState<string[]>([]);
  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const chatRef = useRef<SegsChatHandle>(null);
  
  // Fetch AGL-related documents
  const { data: documentsData } = useFetchKnowledgeDocuments({
    page: 1,
    page_size: 100,
    status_filter: 'ready'
  });

  // Filter documents based on selected topics
  useEffect(() => {
    if (documentsData?.documents) {
      const aglDocuments = documentsData.documents.filter(doc => {
        const title = doc.title?.toLowerCase() || '';
        const isAGL = title.includes('agl') || 
                      title.includes('lighting') || 
                      title.includes('runway') ||
                      title.includes('taxiway') ||
                      title.includes('papi') ||
                      title.includes('approach');
        
        if (selectedTopics.length === 0) return isAGL;
        
        return isAGL && selectedTopics.some(topic => 
          title.includes(topic.toLowerCase().replace(/\s+/g, ''))
        );
      });
      
      setDocumentIds(aglDocuments.map(doc => doc.id));
    }
  }, [documentsData, selectedTopics]);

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
            <Button variant="ghost" size="sm" className="text-sm font-medium hover:text-primary">
              SOP Libraries
            </Button>
            <Button variant="ghost" size="sm" className="text-sm font-medium hover:text-primary">
              Manuals
            </Button>
            <Button variant="ghost" size="sm" className="text-sm font-medium hover:text-primary">
              Recent Issues
            </Button>
            <Button variant="ghost" size="sm" className="text-sm font-medium hover:text-primary">
              Profile
            </Button>
          </nav>

          {/* Right Section: User Info and Device Icons */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-foreground">Welcome Ginni</span>
            
            <User className="h-4 w-4 text-gray-600" />
            
            {/* Device Viewport Switcher */}
            <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewportMode('desktop')}
                className={`p-1 h-7 w-7 ${viewportMode === 'desktop' ? 'bg-gray-800 text-white' : 'text-gray-600 hover:bg-gray-200'}`}
                title="Desktop View"
              >
                <Monitor className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewportMode('laptop')}
                className={`p-1 h-7 w-7 ${viewportMode === 'laptop' ? 'bg-gray-800 text-white' : 'text-gray-600 hover:bg-gray-200'}`}
                title="Laptop View"
              >
                <Laptop className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewportMode('mobile')}
                className={`p-1 h-7 w-7 ${viewportMode === 'mobile' ? 'bg-gray-800 text-white' : 'text-gray-600 hover:bg-gray-200'}`}
                title="Mobile View"
              >
                <Smartphone className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Unified Header Row */}
        <div className="flex border-b bg-background">
          {/* Left Header - Department */}
          <div className="w-80 px-4 py-3 border-r">
            <div className="bg-gray-700 text-white px-4 py-1.5 text-sm font-medium rounded-full hover:bg-gray-600 transition-colors text-center">
              Department-Airside Engineering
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
              selectedTopics={selectedTopics}
              documentIds={documentIds}
            />
          </div>

          {/* Right Sidebar - FAQ */}
          <div className="w-80 border-l bg-background">
            <SegsFAQSidebar onFAQClick={handleFAQClick} />
          </div>
        </div>
      </div>
    </div>
  );
}