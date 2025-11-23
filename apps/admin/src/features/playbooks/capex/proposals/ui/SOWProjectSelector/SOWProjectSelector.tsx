'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Button, Card, Label, Input, cn } from '@synteraiq/design-system';
import { FileText, Loader2, ArrowRight, Building2, CreditCard, CheckCircle, Plus } from 'lucide-react';
import { useFetchProjects } from '@/src/features/playbooks/capex/projects/api/useFetchProjects';
import { useChat } from '@synteraiq/design-system';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';

interface SOWProjectSelectorProps {
  onProjectSelect?: (projectId: string, projectName: string, budget?: string) => void;
}

export function SOWProjectSelector({ onProjectSelect }: SOWProjectSelectorProps) {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [customProjectName, setCustomProjectName] = useState<string>('');
  const [customBudget, setCustomBudget] = useState<string>('');
  const [isUnbudgeted, setIsUnbudgeted] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Fetch projects for dropdown
  const { data: projectsResponse, isLoading } = useFetchProjects({
    playbookSlug,
    workspaceSlug,
    page: 1,
    page_size: 100
  });

  const projects = projectsResponse?.items || [];
  const { sendMessage } = useChat();
  const currencySymbol = useCurrencySymbol();

  const handleProjectSelect = (projectId: string) => {
    setSelectedProjectId(projectId);
    setIsUnbudgeted(false);
  };

  const handleUnbudgetedSelect = () => {
    setIsUnbudgeted(true);
    setSelectedProjectId('');
  };

  const handleGenerateSOW = async () => {
    setIsGenerating(true);
    
    try {
      let projectInfo = '';
      let budget = '';
      
      if (isUnbudgeted && customProjectName) {
        // Unbudgeted project with custom name and budget
        projectInfo = `Unbudgeted Project: ${customProjectName}`;
        budget = customBudget;
      } else if (selectedProjectId) {
        // Budgeted project selected
        const project = projects.find(p => p.id === selectedProjectId);
        if (project) {
          projectInfo = `Project: ${project.name}, Department: ${project.department_name || project.department || 'N/A'}`;
          // Use total_budget or other available budget fields from AopProject
          budget = project.total_budget?.toString() || project.planned?.toString() || '';
        }
      }
      
      // Send to backend with project information and budget
      const prompt = `Generate Statement of Work for ${projectInfo}${budget ? `, Budget: ${currencySymbol}${budget}` : ''}`;
      await sendMessage(prompt);
      
      // Callback if provided
      if (onProjectSelect) {
        onProjectSelect(
          selectedProjectId || 'unbudgeted',
          customProjectName || projects.find(p => p.id === selectedProjectId)?.name || '',
          budget
        );
      }
    } catch (error) {
      console.error('Error generating SOW:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const canGenerate = isUnbudgeted ? customProjectName.trim() !== '' && customBudget.trim() !== '' : selectedProjectId !== '';

  // Get top 3 projects for display
  const displayProjects = projects.slice(0, 3);

  return (
    <div className="space-y-3 w-full max-w-2xl">
      <div className="flex items-center gap-2">
        <FileText className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold">Create Statement of Work</h3>
      </div>
      
      {/* Project Cards Grid - Compact */}
      <div className="grid grid-cols-2 gap-2">
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-2 animate-pulse">
                <div className="h-3 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-2 bg-muted rounded w-1/2"></div>
              </Card>
            ))}
          </>
        ) : (
          <>
            {displayProjects.map((project) => (
              <Card
                key={project.id}
                className={cn(
                  "p-2 cursor-pointer transition-all hover:shadow-sm border",
                  selectedProjectId === project.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                )}
                onClick={() => handleProjectSelect(project.id)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">
                      {project.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {project.project_no}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <CreditCard className="w-2.5 h-2.5 text-muted-foreground" />
                      <span className="text-[10px] font-medium">
                        {project.total_budget_display || project.budgetDisplay || `${currencySymbol}0`}
                      </span>
                    </div>
                  </div>
                  {selectedProjectId === project.id && (
                    <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0 ml-1" />
                  )}
                </div>
              </Card>
            ))}
            
            {/* Unbudgeted Project Card - Compact */}
            <Card
              className={cn(
                "p-2 cursor-pointer transition-all hover:shadow-sm border",
                isUnbudgeted
                  ? "border-primary bg-primary/5"
                  : "border-dashed border-border hover:border-primary/50"
              )}
              onClick={handleUnbudgetedSelect}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-1">
                    <Plus className="w-3 h-3 text-muted-foreground" />
                    <p className="text-xs font-medium">
                      Custom Project
                    </p>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Unbudgeted
                  </p>
                </div>
                {isUnbudgeted && (
                  <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0 ml-1" />
                )}
              </div>
            </Card>
          </>
        )}
      </div>

      {/* Custom Project Form (for unbudgeted) - Compact */}
      {isUnbudgeted && (
        <Card className="p-3 space-y-2 border-primary/20 bg-primary/5">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">Project Name</Label>
              <Input
                type="text"
                value={customProjectName}
                onChange={(e) => setCustomProjectName(e.target.value)}
                placeholder="Enter name"
                className="h-8 text-xs"
              />
            </div>
            
            <div className="space-y-1">
              <Label className="text-xs">Budget ({currencySymbol})</Label>
              <Input
                type="number"
                value={customBudget}
                onChange={(e) => setCustomBudget(e.target.value)}
                placeholder="Amount"
                className="h-8 text-xs"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && canGenerate) {
                    handleGenerateSOW();
                  }
                }}
              />
            </div>
          </div>
          {customBudget && (
            <p className="text-[10px] text-muted-foreground">
              Budget: {currencySymbol}{parseFloat(customBudget || '0').toLocaleString('en-IN')}
            </p>
          )}
        </Card>
      )}

      {/* Selected Project Details (for budgeted) - Compact */}
      {selectedProjectId && !isUnbudgeted && (
        <Card className="p-2 border-primary/20 bg-primary/5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Selected: <span className="font-medium text-foreground">
                {projects.find(p => p.id === selectedProjectId)?.name}
              </span>
            </p>
            <p className="text-xs font-medium">
              {projects.find(p => p.id === selectedProjectId)?.total_budget_display ||
               projects.find(p => p.id === selectedProjectId)?.budgetDisplay ||
               `${currencySymbol}0`}
            </p>
          </div>
        </Card>
      )}

      {/* Generate Button - Compact */}
      <Button
        size="sm"
        onClick={handleGenerateSOW}
        disabled={!canGenerate || isGenerating}
        className="w-full h-8 text-xs"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            Generate SOW
            <ArrowRight className="w-3 h-3 ml-1" />
          </>
        )}
      </Button>
    </div>
  );
}