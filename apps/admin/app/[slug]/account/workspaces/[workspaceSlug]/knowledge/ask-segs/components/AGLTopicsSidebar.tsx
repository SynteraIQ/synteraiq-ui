import { Checkbox, Badge } from '@synteraiq/design-system';
import { useState, useEffect } from 'react';
import { useFetchKnowledgeTopics } from '@/src/features/knowledge/api/useFetchKnowledgeTopics';
import { TopicItemWithDocuments } from '@/src/features/knowledge/model/types';

interface AGLTopicsSidebarProps {
  onTopicsChange?: (topics: TopicItemWithDocuments[]) => void;
}

export function AGLTopicsSidebar({ onTopicsChange }: AGLTopicsSidebarProps) {
  const { data: apiTopics, isLoading, error } = useFetchKnowledgeTopics();
  const [topics, setTopics] = useState<TopicItemWithDocuments[]>([]);

  // Sync API data with local state when data is loaded
  useEffect(() => {
    if (apiTopics) {
      setTopics(apiTopics);
    }
  }, [apiTopics]);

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
        <p className="text-xs text-muted-foreground mt-1">Topics:</p>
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
        ) : (
          <div className="space-y-2.5">
            {topics.map((topic) => (
              <div
                key={topic.id}
                className="flex items-center gap-2 hover:bg-muted/30 p-1.5 rounded-md transition-colors cursor-pointer"
                onClick={() => handleTopicToggle(topic.id)}
              >
                <Checkbox
                  checked={topic.checked}
                  onCheckedChange={() => {}}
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