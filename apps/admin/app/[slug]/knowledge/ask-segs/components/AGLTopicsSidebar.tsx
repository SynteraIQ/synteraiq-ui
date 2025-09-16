import { Checkbox, Badge } from '@synteraiq/design-system';
import { useState } from 'react';

// AGL System topics based on the design
const aglTopics = [
  { id: 'runway-lighting', label: 'Runway Lighting Systems', checked: true },
  { id: 'taxiway-guidance', label: 'Taxiway Guidance Signs', checked: true },
  { id: 'papi-systems', label: 'PAPI/VASI Systems', checked: true },
  { id: 'approach-lighting', label: 'Approach Lighting', checked: true },
  { id: 'stop-bars', label: 'Stop Bar Systems', checked: true },
  { id: 'ccr-operations', label: 'CCR Operations', checked: false },
  { id: 'maintenance-procedures', label: 'Maintenance Procedures', checked: false },
  { id: 'cat-operations', label: 'CAT II/III Operations', checked: false },
  { id: 'emergency-procedures', label: 'Emergency Procedures', checked: false },
  { id: 'safety-protocols', label: 'Safety Protocols', checked: false }
];

interface AGLTopicsSidebarProps {
  onTopicsChange?: (topics: string[]) => void;
}

export function AGLTopicsSidebar({ onTopicsChange }: AGLTopicsSidebarProps) {
  const [topics, setTopics] = useState(aglTopics);

  const handleTopicToggle = (topicId: string) => {
    const updatedTopics = topics.map(topic =>
      topic.id === topicId ? { ...topic, checked: !topic.checked } : topic
    );
    setTopics(updatedTopics);
    
    // Notify parent of selected topics
    const selectedTopics = updatedTopics
      .filter(t => t.checked)
      .map(t => t.label);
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
      </div>
    </div>
  );
}