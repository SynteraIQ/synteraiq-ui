import { Checkbox } from '@synteraiq/design-system';
import { FileText, Search } from 'lucide-react';
import { useState } from 'react';

interface TopicsSidebarProps {
  documents?: any[];
  selectedDocuments?: Set<string>;
  onDocumentSelect?: (docId: string) => void;
  onSelectAll?: () => void;
}

export const TopicsSidebar = ({
  documents = [],
  selectedDocuments = new Set(),
  onDocumentSelect,
  onSelectAll
}: TopicsSidebarProps) => {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter topics based on search
  const filteredTopics = documents.filter(doc =>
    doc.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Search Section */}
      <div className="px-4 py-2 border-b">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-7 pr-2 py-1.5 text-sm border border-border/50 rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Topics List */}
      <div className="px-4">
        {/* Select All Button */}
        {filteredTopics.length > 0 && (
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-medium text-muted-foreground">
              {filteredTopics.length} topics available
            </p>
            <button
              onClick={onSelectAll}
              className="text-xs text-primary hover:underline"
            >
              {selectedDocuments.size === filteredTopics.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
        )}

        {filteredTopics.length > 0 ? (
          <div className="space-y-2">
            {filteredTopics.map((doc) => (
              <div key={doc.id} className="flex items-start gap-2 p-2 rounded hover:bg-muted/50 transition-colors">
                <Checkbox
                  checked={selectedDocuments.has(doc.id)}
                  onCheckedChange={() => onDocumentSelect?.(doc.id)}
                  className="mt-0.5"
                />
                <span
                  className="text-sm text-foreground cursor-pointer flex-1"
                  onClick={() => onDocumentSelect?.(doc.id)}
                >
                  {doc.title}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4">
            <FileText className="h-6 w-6 text-muted-foreground/50 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">
              {searchQuery ? 'No topics found' : 'No topics available'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};