'use client';

import { useState, useEffect } from 'react';
import { Button, Badge } from '@synteraiq/design-system';
import { Monitor, Laptop, Smartphone, User, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { AGLTopicsSidebar } from '../components/AGLTopicsSidebar';
import { SegsChat } from '../components/SegsChat';
import { SegsFAQSidebar } from '../components/SegsFAQSidebar';

interface AskSegsViewProps {
  slug: string;
}

export function AskSegsView({ slug }: AskSegsViewProps) {
  const router = useRouter();
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [documentIds, setDocumentIds] = useState<string[]>([]);
  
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
    // FAQ questions are handled within the chat component
    console.log('FAQ clicked:', question);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* GMR/GEMS Header */}
      <header className="bg-white border-b px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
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
            
            {/* Department Info */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-orange-500">Welcome Ginni</span>
              <span className="text-sm font-medium text-gray-700">
                Department - Airside Engineering
              </span>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="flex items-center gap-6">
            <Button variant="ghost" size="sm" className="text-sm">
              SOP Libraries
            </Button>
            <Button variant="ghost" size="sm" className="text-sm">
              Manuals
            </Button>
            <Button variant="ghost" size="sm" className="text-sm">
              Recent Issues
            </Button>
            <Button variant="ghost" size="sm" className="text-sm">
              <User className="h-4 w-4 mr-1" />
              Profile
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-sm"
              onClick={() => router.push(`/${slug}`)}
            >
              <LogOut className="h-4 w-4 mr-1" />
              Log Out
            </Button>
          </nav>

          {/* Device Icons */}
          <div className="flex items-center gap-2">
            <Monitor className="h-4 w-4 text-gray-600" />
            <Laptop className="h-4 w-4 text-gray-600" />
            <Smartphone className="h-4 w-4 text-gray-600 bg-gray-800 text-white p-0.5 rounded" />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Topics */}
        <div className="w-80 border-r bg-background">
          <AGLTopicsSidebar onTopicsChange={setSelectedTopics} />
        </div>

        {/* Center - Chat Area */}
        <div className="flex-1 flex flex-col">
          <SegsChat 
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
  );
}