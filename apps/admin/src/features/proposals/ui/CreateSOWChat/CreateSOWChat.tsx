'use client';

import React, { useState, useEffect } from 'react';
import { Button, Input, Label, Card, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Badge } from '@synteraiq/design-system';
import { ChevronRight, FileText, Download, X, Loader2, Building, IndianRupee, Calendar, Target } from 'lucide-react';
import { useFetchProjects } from '@/src/features/projects/api/useFetchProjects';
import { useChat } from '@synteraiq/design-system';
import { AopProject } from '@/src/features/projects/model/types';

interface SOWFormData {
  projectId: string;
  projectNo: string;
  projectName: string;
  projectDescription: string;
  department: string;
  type: string;
  nature: string;
  priority: string;
  status: string;
  budget: number;
  budgetDisplay: string;
  plannedAmount: number;
  actualsAmount: number;
  clientContact: string;
}

interface CreateSOWChatProps {
  onComplete?: (data: SOWFormData) => void;
  onCancel?: () => void;
}

export function CreateSOWChat({ onComplete, onCancel }: CreateSOWChatProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Partial<SOWFormData>>({});
  const [selectedProject, setSelectedProject] = useState<AopProject | null>(null);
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
      question: "Select the project for SOW",
      type: 'dropdown'
    },
    {
      id: 'client_contact',
      question: "Enter or update client contact information",
      type: 'text'
    }
  ];

  const currentQuestion = steps[currentStep];

  const handleProjectSelect = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (project) {
      setSelectedProject(project);
      // Auto-fill all available project data
      setFormData({
        projectId: project.id,
        projectNo: project.project_no,
        projectName: project.name,
        projectDescription: project.description,
        department: project.department_name || project.department || '',
        type: project.type,
        nature: project.nature,
        priority: project.priority,
        status: project.status,
        budget: project.total_budget || 0,
        budgetDisplay: project.total_budget_display || `₹${(project.total_budget || 0).toLocaleString('en-IN')}`,
        plannedAmount: project.total_planned || 0,
        actualsAmount: project.total_actuals || 0,
        clientContact: formData.clientContact || '' // Preserve if already entered
      });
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
      // Send to backend chat to get SOW template with all project data
      const prompt = `Generate a Statement of Work template for:
        Project No: ${formData.projectNo}
        Project Name: ${formData.projectName}
        Description: ${formData.projectDescription}
        Department: ${formData.department}
        Type: ${formData.type}
        Nature: ${formData.nature}
        Priority: ${formData.priority}
        Status: ${formData.status}
        Budget: ${formData.budgetDisplay}
        Planned Amount: ₹${formData.plannedAmount?.toLocaleString('en-IN')}
        Actuals: ₹${formData.actualsAmount?.toLocaleString('en-IN')}
        Client Contact: ${formData.clientContact}`;
      
      // This would typically call the backend
      await sendMessage(prompt);
      
      // For now, create a comprehensive template with actual project data
      const template = `
STATEMENT OF WORK (SOW)

================================================================================
PROJECT INFORMATION
================================================================================

Project No:          ${formData.projectNo}
Project Name:        ${formData.projectName}
Department:          ${formData.department}
Project Type:        ${formData.type}
Nature:              ${formData.nature}
Priority:            ${formData.priority}
Status:              ${formData.status}

Client Contact:      ${formData.clientContact || '[To be filled]'}

================================================================================
1. PROJECT DESCRIPTION
================================================================================

${formData.projectDescription}

================================================================================
2. SCOPE OF WORK
================================================================================

The scope of this ${formData.nature} project includes:
- [Based on project type: ${formData.type}]
- [Specific deliverables to be defined]
- [Key milestones and objectives]

================================================================================
3. BUDGET AND FINANCIAL DETAILS
================================================================================

Total Budget:        ${formData.budgetDisplay}
Planned Amount:      ₹${formData.plannedAmount?.toLocaleString('en-IN')}
Actuals to Date:     ₹${formData.actualsAmount?.toLocaleString('en-IN')}
Balance:             ₹${((formData.budget || 0) - (formData.actualsAmount || 0)).toLocaleString('en-IN')}

================================================================================
4. TIMELINE
================================================================================

Project Status: ${formData.status}
[Timeline to be detailed based on project requirements]

================================================================================
5. DELIVERABLES
================================================================================

[Specific deliverables based on project nature and type]

================================================================================
6. TERMS & CONDITIONS
================================================================================

- Payment terms as per organizational policy
- Standard terms and conditions apply
- Change management process to be followed for scope modifications

================================================================================

Generated on: ${new Date().toLocaleDateString('en-IN', { 
  weekday: 'long', 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric' 
})}

Document Reference: SOW-${formData.projectNo}-${Date.now()}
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
            (currentStep === 1 && !formData.clientContact) ||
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

      {/* Preview of auto-filled project data */}
      {selectedProject && (
        <div className="pt-3 border-t space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Auto-filled from project:</p>
          
          {/* Project Overview */}
          <div className="bg-muted/50 p-3 rounded-lg space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-sm font-medium">{formData.projectName}</h4>
                <p className="text-xs text-muted-foreground mt-1">{formData.projectDescription}</p>
              </div>
              <Badge variant="outline" className="text-xs">
                {formData.projectNo}
              </Badge>
            </div>
            
            {/* Key Details Grid */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <div className="flex items-center gap-1">
                <Building className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs">{formData.department}</span>
              </div>
              <div className="flex items-center gap-1">
                <Target className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs">{formData.priority} Priority</span>
              </div>
              <div className="flex items-center gap-1">
                <IndianRupee className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs">{formData.budgetDisplay}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs">{formData.status}</span>
              </div>
            </div>
            
            {/* Additional Info */}
            <div className="flex flex-wrap gap-1 pt-1">
              <Badge variant="secondary" className="text-xs">
                Type: {formData.type}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                Nature: {formData.nature}
              </Badge>
              {formData.actualsAmount && formData.actualsAmount > 0 && (
                <Badge variant="outline" className="text-xs">
                  Actuals: ₹{formData.actualsAmount.toLocaleString('en-IN')}
                </Badge>
              )}
            </div>
          </div>
          
          {/* Client Contact if filled */}
          {formData.clientContact && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Client Contact:</span>
              <span className="text-xs font-medium">{formData.clientContact}</span>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}