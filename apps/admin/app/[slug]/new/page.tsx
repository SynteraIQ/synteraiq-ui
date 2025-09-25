'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Input, Textarea, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { Plus, FileText, TrendingUp, BookOpenCheck, MapPin, MessageSquare } from 'lucide-react';

interface WorkspaceOption {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  path: string;
}

export default function NewSessionPage() {
  const router = useRouter();
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>('');
  const [sessionName, setSessionName] = useState('');
  const [sessionDescription, setSessionDescription] = useState('');

  const workspaceOptions: WorkspaceOption[] = [
    {
      id: 'ask',
      name: 'Ask AI',
      icon: <MessageSquare className="h-5 w-5" />,
      description: 'Start a conversation with AI',
      path: '/ask',
    },
    {
      id: 'capex',
      name: 'CapEx Session',
      icon: <TrendingUp className="h-5 w-5" />,
      description: 'Work on capital expenditure tasks',
      path: '/finance/capex',
    },
    {
      id: 'knowledge',
      name: 'Knowledge Search',
      icon: <BookOpenCheck className="h-5 w-5" />,
      description: 'Search and explore knowledge base',
      path: '/knowledge',
    },
    {
      id: 'field',
      name: 'Field Support',
      icon: <MapPin className="h-5 w-5" />,
      description: 'Get field engineering assistance',
      path: '/knowledge/ask?context=field',
    },
    {
      id: 'document',
      name: 'Document Upload',
      icon: <FileText className="h-5 w-5" />,
      description: 'Upload and manage documents',
      path: '/knowledge/upload',
    },
  ];

  const handleCreateSession = () => {
    if (!selectedWorkspace) {
      alert('Please select a workspace type');
      return;
    }

    const workspace = workspaceOptions.find(w => w.id === selectedWorkspace);
    if (workspace) {
      // In production, you would save the session details to backend
      // For now, we'll just navigate to the selected workspace
      const sessionParams = new URLSearchParams({
        session: 'new',
        name: sessionName || 'Untitled Session',
        description: sessionDescription || '',
      });

      router.push(`${workspace.path}?${sessionParams.toString()}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold flex items-center gap-2 mb-2">
            <Plus className="h-6 w-6 text-primary" />
            New Session
          </h1>
          <p className="text-sm text-muted-foreground">
            Create a new work session in your preferred workspace
          </p>
        </div>

        <Card className="p-6">
          <div className="space-y-6">
            {/* Session Name */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Session Name
              </label>
              <Input
                placeholder="Enter a name for this session"
                value={sessionName}
                onChange={(e) => setSessionName(e.target.value)}
              />
            </div>

            {/* Workspace Type */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Workspace Type <span className="text-red-500">*</span>
              </label>
              <Select value={selectedWorkspace} onValueChange={setSelectedWorkspace}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a workspace" />
                </SelectTrigger>
                <SelectContent>
                  {workspaceOptions.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                      <div className="flex items-center gap-2">
                        {option.icon}
                        <div>
                          <p className="font-medium">{option.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {option.description}
                          </p>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Session Description */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Description (Optional)
              </label>
              <Textarea
                placeholder="What do you want to accomplish in this session?"
                value={sessionDescription}
                onChange={(e) => setSessionDescription(e.target.value)}
                rows={4}
              />
            </div>

            {/* Quick Templates */}
            <div>
              <p className="text-sm font-medium mb-2">Quick Templates</p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedWorkspace('capex');
                    setSessionName('New CapEx Proposal');
                    setSessionDescription('Create and submit a new capital expenditure proposal');
                  }}
                >
                  New Proposal
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedWorkspace('capex');
                    setSessionName('AOP Upload Session');
                    setSessionDescription('Upload and process Annual Operating Plan files');
                  }}
                >
                  AOP Upload
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedWorkspace('knowledge');
                    setSessionName('Research Session');
                    setSessionDescription('Search and analyze knowledge base documents');
                  }}
                >
                  Research
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedWorkspace('ask');
                    setSessionName('AI Consultation');
                    setSessionDescription('Get AI assistance with questions and tasks');
                  }}
                >
                  AI Help
                </Button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-4 border-t">
              <Button
                onClick={handleCreateSession}
                disabled={!selectedWorkspace}
                className="flex-1"
              >
                Create Session
              </Button>
              <Button
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </div>
        </Card>
    </div>
  );
}