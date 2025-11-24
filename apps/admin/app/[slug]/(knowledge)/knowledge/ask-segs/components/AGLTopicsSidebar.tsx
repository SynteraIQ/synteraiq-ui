import { Checkbox, Badge, Input } from '@synteraiq/design-system';
import { useState, useEffect, useMemo } from 'react';
import { useFetchKnowledgeTopics } from '@/src/features/platform/knowledge/api/useFetchKnowledgeTopics';
import { TopicItemWithDocuments } from '@/src/features/platform/knowledge/model/types';
import { Search } from 'lucide-react';

interface AGLTopicsSidebarProps {
  onTopicsChange?: (topics: TopicItemWithDocuments[]) => void;
}

export function AGLTopicsSidebar({ onTopicsChange }: AGLTopicsSidebarProps) {
  const { data: apiTopics, isLoading, error } = useFetchKnowledgeTopics();
  const [topics, setTopics] = useState<TopicItemWithDocuments[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Sync API data with local state when data is loaded
  useEffect(() => {
    if (apiTopics) {
      setTopics(apiTopics);
    }
  }, [apiTopics]);

  // Filter topics based on search query
  const filteredTopics = useMemo(() => {
    if (!searchQuery.trim()) return topics;

    const query = searchQuery.toLowerCase();
    return topics.filter(topic =>
      topic.label.toLowerCase().includes(query)
    );
  }, [topics, searchQuery]);

  const handleTopicToggle = (topicId: string) => {
    const updatedTopics = topics.map(topic =>
      topic.id === topicId ? { ...topic, checked: !topic.checked } : topic
    );
    setTopics(updatedTopics);

    // Notify parent of selected topics with their document IDs
    const selectedTopics = updatedTopics.filter(t => t.checked);
    onTopicsChange?.(selectedTopics);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b">
        <h3 className="text-sm font-semibold text-foreground">AGL System</h3>
        {/* <p className="text-xs text-muted-foreground mt-1">Topics:</p> */}

        {/* Search Input */}
        {topics.length > 0 && (
          <div className="mt-3 relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 pr-3 text-xs"
            />
          </div>
        )}
      </div>

      {/* Topics List */}
      <div className="flex-1 overflow-auto px-4 py-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="ml-2 text-sm text-muted-foreground">Loading topics...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-sm text-destructive mb-2">Failed to load topics</p>
            <p className="text-xs text-muted-foreground">Please try again later</p>
          </div>
        ) : topics.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-sm text-muted-foreground">No topics available</p>
          </div>
        ) : filteredTopics.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-sm text-muted-foreground">No topics found</p>
            <p className="text-xs text-muted-foreground mt-1">Try a different search term</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredTopics.map((topic) => (
              <div
                key={topic.id}
                className="flex items-center gap-2 hover:bg-muted/30 p-1.5 rounded-md transition-colors cursor-pointer"
                onClick={() => handleTopicToggle(topic.id)}
              >
                <Checkbox
                  checked={topic.checked}
                  onCheckedChange={() => { }}
                  className="pointer-events-none"
                />
                <span className="text-sm text-foreground select-none">
                  {topic.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
