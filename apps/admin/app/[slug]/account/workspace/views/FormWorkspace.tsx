'use client';

import { useState } from 'react';
import {
  Button,
  Input,
  Label,
  Textarea,
  Badge,
  Alert,
  AlertDescription,
  Card
} from '@synteraiq/design-system';
import { Building2, AlertCircle } from 'lucide-react';
import { useCreateWorkspace } from '@/src/features/workspace/api/useCreateWorkspace';
import { useWorkspaceIQ } from '@/src/providers/WorkspaceIQContext';

interface FormWorkspaceProps {
  onSuccessSubmit?: (workspace: any) => void;
  onErrorSubmit?: (error: Error) => void;
}

const IQ_MODULE_OPTIONS = [
  { value: 'capex', label: 'CapexIQ', icon: '💰', description: 'Capital expenditure management', available: true },
  { value: 'opex', label: 'OpexIQ', icon: '📊', description: 'Operating expense tracking', available: false },
  { value: 'field', label: 'FieldIQ', icon: '🏗️', description: 'Field operations management', available: true },
  { value: 'knowledge', label: 'KnowledgeIQ', icon: '📚', description: 'Knowledge base and documentation', available: true },
  { value: 'compliance', label: 'ComplianceIQ', icon: '✅', description: 'Compliance and audit tracking', available: true },
  { value: 'insights', label: 'InsightsIQ', icon: '💡', description: 'Business intelligence and insights', available: true }
];

export const FormWorkspace = ({ 
  onSuccessSubmit,
  onErrorSubmit 
}: FormWorkspaceProps) => {
  const { mutate: createWorkspace, isPending } = useCreateWorkspace();
  const { refetchWorkspaces } = useWorkspaceIQ();
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    iqModules: [] as string[]
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-generate slug from name
  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    }));
  };

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Workspace name is required';
    }
    
    if (!formData.slug.trim()) {
      newErrors.slug = 'Workspace slug is required';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    }
    
    if (formData.iqModules.length === 0) {
      newErrors.iqModules = 'Please select at least one IQ module';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Toggle IQ module selection
  const toggleIQModule = (moduleValue: string) => {
    setFormData(prev => ({
      ...prev,
      iqModules: prev.iqModules.includes(moduleValue)
        ? prev.iqModules.filter(m => m !== moduleValue)
        : [...prev.iqModules, moduleValue]
    }));
    // Clear error when user selects a module
    if (errors.iqModules) {
      setErrors(prev => ({ ...prev, iqModules: '' }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    createWorkspace(
      {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        domain: formData.iqModules.join(','), // Join multiple modules with comma
        environment: 'production', // Default to production
        max_users: 100, // Default max users
        settings: {
          features: {
            chat_enabled: true,
            analytics_enabled: true,
            api_access: true
          },
          iq_modules: formData.iqModules // Store as array in settings
        }
      },
      {
        onSuccess: (data) => {
          // Refetch workspaces list
          refetchWorkspaces();
          
          // Call success callback if provided
          if (onSuccessSubmit) {
            onSuccessSubmit(data);
          }
        },
        onError: (error: any) => {
          setErrors({
            submit: error.response?.data?.message || 'Failed to create workspace'
          });
          
          // Call error callback if provided
          if (onErrorSubmit) {
            onErrorSubmit(error);
          }
        }
      }
    );
  };

  return (
    <div className="px-4 py-4 max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Error Alert */}
        {errors.submit && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{errors.submit}</AlertDescription>
          </Alert>
        )}
        
        <Card className="p-6 space-y-4">
          {/* Workspace Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              placeholder="Finance Team"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name}</p>
            )}
            {formData.slug && (
              <p className="text-xs text-muted-foreground mt-1">
                URL: workspace/{formData.slug}
              </p>
            )}
          </div>
          
          {/* Description - Optional */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description (optional)"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={2}
              className="resize-none"
            />
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          {/* IQ Module Multi-Selection */}
          <div className="space-y-3">
            <Label>
              IQ Modules <span className="text-red-500">*</span>
              <span className="text-xs text-muted-foreground font-normal ml-2">Select one or more</span>
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {IQ_MODULE_OPTIONS.map((option) => (
                <div
                  key={option.value}
                  onClick={() => option.available && toggleIQModule(option.value)}
                  className={`
                    p-3 rounded-lg border-2 transition-all relative
                    ${!option.available 
                      ? 'border-border/50 bg-muted/30 cursor-not-allowed opacity-60'
                      : formData.iqModules.includes(option.value)
                        ? 'border-primary bg-primary/5 shadow-sm cursor-pointer'
                        : 'border-border hover:border-primary/50 hover:bg-muted/50 cursor-pointer'
                    }
                  `}
                >
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 text-lg">{option.icon}</span>
                    <div className="flex-1">
                      <div className="font-medium text-sm flex items-center gap-2">
                        {option.label}
                        {!option.available && (
                          <Badge variant="secondary" className="text-xs px-1.5 py-0">
                            Coming Soon
                          </Badge>
                        )}
                        {option.available && formData.iqModules.includes(option.value) && (
                          <Badge variant="default" className="text-xs px-1.5 py-0">
                            Selected
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {option.description}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {errors.iqModules && (
              <p className="text-xs text-red-500">{errors.iqModules}</p>
            )}
          </div>
        </Card>
        
        {/* Submit Button */}
        <div className="flex justify-end gap-2">
          <Button
            type="submit"
            disabled={isPending}
            size="lg"
          >
            {isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                Creating...
              </>
            ) : (
              <>
                <Building2 className="h-4 w-4 mr-2" />
                Create Workspace
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};