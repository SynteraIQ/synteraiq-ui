import { Checkbox, Badge } from '@synteraiq/design-system';
import { useState } from 'react';

// AGL System topics based on the design
const aglTopics = [
  { id: 'atc-communication', label: 'Communication with ATC', checked: false },
  { id: 'lighting', label: 'Lighting', checked: false },
  { id: 'light-units-maintenance', label: 'Light Units Maintenance', checked: false },
  { id: 'substations', label: 'Substations', checked: false },
  { id: 'maintenance-light-units', label: 'Maintenance of Light Units', checked: false },
  { id: 'manholes', label: 'Manholes', checked: false },
  { id: 'photometric-measurement', label: 'Photometric measurement', checked: false },
  { id: 'safety-risk-assessment', label: 'Safety Risk Assessment', checked: false },
  { id: 'serviceability-inspection', label: 'Serviceability inspection', checked: false },
  { id: 'bm-works', label: 'BM works', checked: false },
  { id: 'local-control', label: 'Local control', checked: false },
  { id: 'monsoon-preparedness', label: 'Monsoon Preparedness', checked: false },
  { id: 'pm-bm-works', label: 'PM & BM works', checked: false },
  { id: 'runway-works', label: 'Runway works', checked: false },
  { id: 'papi-calibration', label: 'PAPI calibration', checked: false },
  { id: 'ops-area-excavation', label: 'OPS area excavation', checked: false },
  { id: 'ir-check-cables', label: 'IR check cables', checked: false },
  { id: 'improvement-works', label: 'Improvement works', checked: false },
  { id: 'safeguarding-lvp', label: 'Safeguarding & LVP', checked: false },
  { id: 'assets', label: 'Assets', checked: false },
  { id: 'human-factors', label: 'Human factors', checked: false },
  { id: 'runway-crossing-lights', label: 'Runway Crossing Lights', checked: false },
  { id: 'serviceability', label: 'Serviceability', checked: false }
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