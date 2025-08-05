"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Label } from "@synteraiq/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Textarea } from "@synteraiq/design-system";
import { Bot, ArrowLeft, Save, Sparkles } from "lucide-react";
import { useOrgAssistant } from "../../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CreateAssistantPage() {
  const { orgId } = useParams();
  const router = useRouter();
  const { organizations } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    description: "",
    type: "general",
    permissions: [] as string[],
  });

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    setCurrentOrg(org);
  }, [orgId, organizations]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Redirect to the new assistant's dashboard
    router.push(`/dashboard/${orgId}/assistants/new-assistant-id`);
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!currentOrg) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Bot className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Organization Not Found</h2>
          <p className="text-gray-600 mb-4">The requested organization could not be found.</p>
          <Button onClick={() => router.push(`/dashboard/${orgId}/assistants`)}>
            Back to Assistants
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => router.push(`/dashboard/${orgId}/assistants`)}
            className="p-2"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <Bot className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Create New Assistant</h1>
            <p className="text-gray-600">{currentOrg.name}</p>
          </div>
        </div>

        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              Assistant Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                    Assistant Name
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => updateFormData("name", e.target.value)}
                    placeholder="e.g., CapEx Assistant"
                    className="mt-1"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="role" className="text-sm font-medium text-gray-700">
                    Role
                  </Label>
                  <Select value={formData.role} onValueChange={(value: string) => updateFormData("role", value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Initiator">Initiator</SelectItem>
                      <SelectItem value="Advisor">Advisor</SelectItem>
                      <SelectItem value="Approver">Approver</SelectItem>
                      <SelectItem value="Reviewer">Reviewer</SelectItem>
                      <SelectItem value="Manager">Manager</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="type" className="text-sm font-medium text-gray-700">
                  Assistant Type
                </Label>
                <Select value={formData.type} onValueChange={(value: string) => updateFormData("type", value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Assistant</SelectItem>
                    <SelectItem value="capex">CapEx Specialist</SelectItem>
                    <SelectItem value="hr">HR Assistant</SelectItem>
                    <SelectItem value="finance">Finance Assistant</SelectItem>
                    <SelectItem value="operations">Operations Assistant</SelectItem>
                    <SelectItem value="custom">Custom Assistant</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => updateFormData("description", e.target.value)}
                  placeholder="Describe the assistant's purpose and capabilities..."
                  className="mt-1"
                  rows={4}
                />
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-3">Default Permissions</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="read"
                      checked={formData.permissions.includes('read')}
                      onChange={(e) => {
                        if (e.target.checked) {
                          updateFormData("permissions", [...formData.permissions, 'read']);
                        } else {
                          updateFormData("permissions", formData.permissions.filter(p => p !== 'read'));
                        }
                      }}
                      className="rounded"
                    />
                    <Label htmlFor="read" className="text-sm text-gray-700">Read Access</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="write"
                      checked={formData.permissions.includes('write')}
                      onChange={(e) => {
                        if (e.target.checked) {
                          updateFormData("permissions", [...formData.permissions, 'write']);
                        } else {
                          updateFormData("permissions", formData.permissions.filter(p => p !== 'write'));
                        }
                      }}
                      className="rounded"
                    />
                    <Label htmlFor="write" className="text-sm text-gray-700">Write Access</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="approve"
                      checked={formData.permissions.includes('approve')}
                      onChange={(e) => {
                        if (e.target.checked) {
                          updateFormData("permissions", [...formData.permissions, 'approve']);
                        } else {
                          updateFormData("permissions", formData.permissions.filter(p => p !== 'approve'));
                        }
                      }}
                      className="rounded"
                    />
                    <Label htmlFor="approve" className="text-sm text-gray-700">Approval Rights</Label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(`/dashboard/${orgId}/assistants`)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700"
                  disabled={isLoading || !formData.name || !formData.role}
                >
                  {isLoading ? (
                    <>
                      <Save className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Create Assistant
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 