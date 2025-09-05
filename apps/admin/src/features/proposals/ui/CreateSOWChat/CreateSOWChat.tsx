'use client';

import React, { useState, useEffect } from 'react';
import { Button, Input, Label, Card, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { ChevronRight, FileText, Download, X, Loader2 } from 'lucide-react';
import { useFetchProjects } from '@/src/features/projects/api/useFetchProjects';
import { useChat } from '@synteraiq/design-system';

interface SOWFormData {
  projectId: string;
  projectName: string;
  projectTitle: string;
  clientContact: string;
}

interface CreateSOWChatProps {
  onComplete?: (data: SOWFormData) => void;
  onCancel?: () => void;
}

export function CreateSOWChat({ onComplete, onCancel }: CreateSOWChatProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Partial<SOWFormData>>({});
  const [sowTemplate, setSowTemplate] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Fetch projects for dropdown
  const { data: projectsResponse } = useFetchProjects({
    page: 1,
    page_size: 100
  });
  
  const projects = projectsResponse?.items || [];
  const { sendMessage } = useChat();

  const steps = [
    {
      id: 'project',
      question: "Select the project",
      type: 'dropdown'
    },
    {
      id: 'project_title',
      question: "Enter the project/program title",
      type: 'text'
    },
    {
      id: 'client_contact',
      question: "Enter client contact information",
      type: 'text'
    }
  ];

  const currentQuestion = steps[currentStep];

  const handleProjectSelect = (projectId: string) => {
    const selectedProject = projects.find(p => p.id === projectId);
    if (selectedProject) {
      setFormData(prev => ({
        ...prev,
        projectId,
        projectName: selectedProject.name
      }));
    }
  };

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Generate SOW template from backend
      await generateSOW();
    }
  };

  const generateSOW = async () => {
    setIsGenerating(true);
    try {
      // Send to backend chat to get SOW template
      const prompt = `Generate a Statement of Work template for:
        Project: ${formData.projectName}
        Title: ${formData.projectTitle}
        Client Contact: ${formData.clientContact}`;
      
      // This would typically call the backend
      await sendMessage(prompt);
      
      // For now, create a mock template
      const template = `
STATEMENT OF WORK

Project Name: ${formData.projectName}
Project Title: ${formData.projectTitle}
Client Contact: ${formData.clientContact}

1. PROJECT OVERVIEW
   [Project description and objectives]

2. SCOPE OF WORK
   [Detailed scope description]

3. DELIVERABLES
   [List of deliverables]

4. TIMELINE
   [Project timeline and milestones]

5. BUDGET
   [Budget breakdown]

6. TERMS & CONDITIONS
   [Standard terms]

Generated on: ${new Date().toLocaleDateString()}
      `;
      
      setSowTemplate(template);
      
      if (onComplete) {
        onComplete(formData as SOWFormData);
      }
    } catch (error) {
      console.error('Error generating SOW:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([sowTemplate], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SOW_${formData.projectName}_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  // If SOW is generated, show download view
  if (sowTemplate) {
    return (
      <Card className="p-4 space-y-4 max-w-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            <h3 className="text-sm font-semibold">Statement of Work Generated</h3>
          </div>
          {onCancel && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onCancel}
              className="h-7 w-7 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
        
        <div className="bg-muted p-3 rounded-lg">
          <pre className="text-xs whitespace-pre-wrap">{sowTemplate.slice(0, 500)}...</pre>
        </div>
        
        <Button
          size="sm"
          onClick={handleDownload}
          className="w-full"
        >
          <Download className="w-4 h-4 mr-2" />
          Download SOW Document
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-4 space-y-4 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-semibold">Create Statement of Work</h3>
        </div>
        {onCancel && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onCancel}
            className="h-7 w-7 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Step {currentStep + 1} of {steps.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Current Question */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">
          {currentQuestion.question}
        </Label>
        
        {currentQuestion.type === 'dropdown' ? (
          <Select 
            value={formData.projectId || ''}
            onValueChange={handleProjectSelect}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a project" />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : currentQuestion.id === 'project_title' ? (
          <Input
            type="text"
            value={formData.projectTitle || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, projectTitle: e.target.value }))}
            placeholder="e.g., Digital Transformation Initiative"
            autoFocus
            onKeyPress={(e) => {
              if (e.key === 'Enter' && formData.projectTitle) {
                handleNext();
              }
            }}
          />
        ) : (
          <Input
            type="text"
            value={formData.clientContact || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, clientContact: e.target.value }))}
            placeholder="e.g., John Doe - john@company.com"
            autoFocus
            onKeyPress={(e) => {
              if (e.key === 'Enter' && formData.clientContact) {
                handleNext();
              }
            }}
          />
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between">
        <div>
          {currentStep > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCurrentStep(currentStep - 1)}
            >
              Back
            </Button>
          )}
        </div>
        
        <Button
          size="sm"
          onClick={handleNext}
          disabled={
            (currentStep === 0 && !formData.projectId) ||
            (currentStep === 1 && !formData.projectTitle) ||
            (currentStep === 2 && !formData.clientContact) ||
            isGenerating
          }
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              Generating...
            </>
          ) : currentStep === steps.length - 1 ? (
            <>
              <FileText className="w-4 h-4 mr-1" />
              Generate SOW
            </>
          ) : (
            <>
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </>
          )}
        </Button>
      </div>

      {/* Preview of collected data */}
      {(formData.projectName || formData.projectTitle || formData.clientContact) && (
        <div className="pt-3 border-t space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Information collected:</p>
          <div className="space-y-1 text-xs">
            {formData.projectName && (
              <div>Project: {formData.projectName}</div>
            )}
            {formData.projectTitle && (
              <div>Title: {formData.projectTitle}</div>
            )}
            {formData.clientContact && (
              <div>Client: {formData.clientContact}</div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}