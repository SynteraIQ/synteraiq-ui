'use client';

import React, { useState } from 'react';
import { Button, Card, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Input } from '@synteraiq/design-system';
import { FileText, Loader2, ArrowRight } from 'lucide-react';
import { useFetchProjects } from '@/src/features/projects/api/useFetchProjects';
import { useChat } from '@synteraiq/design-system';

interface SOWProjectSelectorProps {
  onProjectSelect?: (projectId: string, projectName: string) => void;
}

export function SOWProjectSelector({ onProjectSelect }: SOWProjectSelectorProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [customProjectName, setCustomProjectName] = useState<string>('');
  const [isUnbudgeted, setIsUnbudgeted] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Fetch projects for dropdown
  const { data: projectsResponse, isLoading } = useFetchProjects({
    page: 1,
    page_size: 100
  });
  
  const projects = projectsResponse?.items || [];
  const { sendMessage } = useChat();

  const handleGenerateSOW = async () => {
    setIsGenerating(true);
    
    try {
      let projectInfo = '';
      
      if (isUnbudgeted && customProjectName) {
        // Unbudgeted project with custom name
        projectInfo = `Unbudgeted Project: ${customProjectName}`;
      } else if (selectedProjectId) {
        // Budgeted project selected
        const project = projects.find(p => p.id === selectedProjectId);
        if (project) {
          projectInfo = `Project: ${project.name}, Department: ${project.department_name || project.department || 'N/A'}`;
        }
      }
      
      // Send to backend with project information (without ID in the prompt)
      const prompt = `Generate Statement of Work for ${projectInfo}`;
      await sendMessage(prompt);
      
      // Callback if provided
      if (onProjectSelect) {
        onProjectSelect(
          selectedProjectId || 'unbudgeted',
          customProjectName || projects.find(p => p.id === selectedProjectId)?.name || ''
        );
      }
    } catch (error) {
      console.error('Error generating SOW:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const canGenerate = isUnbudgeted ? customProjectName.trim() !== '' : selectedProjectId !== '';

  return (
    <Card className="p-4 space-y-4 max-w-md">
      <div className="flex items-center gap-2">
        <FileText className="w-5 h-5 text-primary" />
        <h3 className="text-sm font-semibold">Create Statement of Work</h3>
      </div>
      
      <div className="space-y-3">
        <div className="space-y-2">
          <Label className="text-sm">Is this for a budgeted project?</Label>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={!isUnbudgeted ? "default" : "outline"}
              onClick={() => setIsUnbudgeted(false)}
            >
              Budgeted
            </Button>
            <Button
              size="sm"
              variant={isUnbudgeted ? "default" : "outline"}
              onClick={() => setIsUnbudgeted(true)}
            >
              Unbudgeted
            </Button>
          </div>
        </div>

        {!isUnbudgeted ? (
          <div className="space-y-2">
            <Label className="text-sm">Select a project</Label>
            <Select 
              value={selectedProjectId}
              onValueChange={setSelectedProjectId}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder={isLoading ? "Loading projects..." : "Choose a project"} />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.project_no} - {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : (
          <div className="space-y-2">
            <Label className="text-sm">Enter project name</Label>
            <Input
              type="text"
              value={customProjectName}
              onChange={(e) => setCustomProjectName(e.target.value)}
              placeholder="e.g., Digital Transformation Initiative"
              onKeyPress={(e) => {
                if (e.key === 'Enter' && canGenerate) {
                  handleGenerateSOW();
                }
              }}
            />
          </div>
        )}
      </div>

      <Button
        size="sm"
        onClick={handleGenerateSOW}
        disabled={!canGenerate || isGenerating}
        className="w-full"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            Generating SOW...
          </>
        ) : (
          <>
            Generate SOW
            <ArrowRight className="w-4 h-4 ml-1" />
          </>
        )}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        The SOW will be generated using your organization's templates and context
      </p>
    </Card>
  );
}