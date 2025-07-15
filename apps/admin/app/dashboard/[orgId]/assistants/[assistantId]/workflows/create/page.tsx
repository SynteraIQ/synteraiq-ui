"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@ui/card";
import { Button } from "@ui/button";
import { Input } from "@ui/input";
import { Label } from "@ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui/select";
import { Textarea } from "@ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@ui/tabs";
import { 
  ArrowLeft, Save, Plus, Trash2, Workflow, UserCheck, Zap, 
  Settings, Users, Clock, AlertCircle, CheckCircle, ArrowRight
} from "lucide-react";
import { useOrgAssistant } from "../../../../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CreateWorkflowPage() {
  const { orgId, assistantId } = useParams();
  const router = useRouter();
  const { organizations, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [currentAssistant, setCurrentAssistant] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("approval-flow");
  const [isLoading, setIsLoading] = useState(false);

  // Approval Flow Form Data
  const [approvalFlowData, setApprovalFlowData] = useState({
    name: "",
    description: "",
    type: "Approval Flow",
    priority: "Medium",
    steps: [
      { id: '1', name: '', role: '', order: 1, estimatedDays: 1 }
    ],
    rules: [
      { condition: '', action: '' }
    ]
  });

  // Rule-Based Workflow Form Data
  const [ruleBasedData, setRuleBasedData] = useState({
    name: "",
    description: "",
    type: "Rule-Based",
    priority: "Medium",
    rules: [
      { condition: '', action: '', priority: 'Medium' }
    ],
    triggers: [''],
    automationLevel: "Medium"
  });

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    const assistant = assistants.find(a => a.id === assistantId && a.orgId === orgId);
    setCurrentOrg(org);
    setCurrentAssistant(assistant);
  }, [orgId, assistantId, organizations, assistants]);

  const updateApprovalFlowData = (field: string, value: any) => {
    setApprovalFlowData(prev => ({ ...prev, [field]: value }));
  };

  const updateRuleBasedData = (field: string, value: any) => {
    setRuleBasedData(prev => ({ ...prev, [field]: value }));
  };

  const addApprovalStep = () => {
    const newStep = {
      id: Date.now().toString(),
      name: '',
      role: '',
      order: approvalFlowData.steps.length + 1,
      estimatedDays: 1
    };
    setApprovalFlowData(prev => ({
      ...prev,
      steps: [...prev.steps, newStep]
    }));
  };

  const removeApprovalStep = (stepId: string) => {
    setApprovalFlowData(prev => ({
      ...prev,
      steps: prev.steps.filter(step => step.id !== stepId)
    }));
  };

  const updateApprovalStep = (stepId: string, field: string, value: any) => {
    setApprovalFlowData(prev => ({
      ...prev,
      steps: prev.steps.map(step => 
        step.id === stepId ? { ...step, [field]: value } : step
      )
    }));
  };

  const addRule = () => {
    const newRule = { condition: '', action: '' };
    setApprovalFlowData(prev => ({
      ...prev,
      rules: [...prev.rules, newRule]
    }));
  };

  const removeRule = (index: number) => {
    setApprovalFlowData(prev => ({
      ...prev,
      rules: prev.rules.filter((_, i) => i !== index)
    }));
  };

  const updateRule = (index: number, field: string, value: string) => {
    setApprovalFlowData(prev => ({
      ...prev,
      rules: prev.rules.map((rule, i) => 
        i === index ? { ...rule, [field]: value } : rule
      )
    }));
  };

  const addRuleBasedRule = () => {
    const newRule = { condition: '', action: '', priority: 'Medium' };
    setRuleBasedData(prev => ({
      ...prev,
      rules: [...prev.rules, newRule]
    }));
  };

  const removeRuleBasedRule = (index: number) => {
    setRuleBasedData(prev => ({
      ...prev,
      rules: prev.rules.filter((_, i) => i !== index)
    }));
  };

  const updateRuleBasedRule = (index: number, field: string, value: string) => {
    setRuleBasedData(prev => ({
      ...prev,
      rules: prev.rules.map((rule, i) => 
        i === index ? { ...rule, [field]: value } : rule
      )
    }));
  };

  const addTrigger = () => {
    setRuleBasedData(prev => ({
      ...prev,
      triggers: [...prev.triggers, '']
    }));
  };

  const removeTrigger = (index: number) => {
    setRuleBasedData(prev => ({
      ...prev,
      triggers: prev.triggers.filter((_, i) => i !== index)
    }));
  };

  const updateTrigger = (index: number, value: string) => {
    setRuleBasedData(prev => ({
      ...prev,
      triggers: prev.triggers.map((trigger, i) => 
        i === index ? value : trigger
      )
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Redirect to workflows page
    router.push(`/dashboard/${orgId}/assistants/${assistantId}/workflows`);
  };

  if (!currentOrg || !currentAssistant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Workflow className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Assistant Not Found</h2>
          <p className="text-gray-600 mb-4">The requested assistant could not be found.</p>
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
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => router.push(`/dashboard/${orgId}/assistants/${assistantId}/workflows`)}
            className="p-2"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <Workflow className="w-8 h-8 text-purple-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Create Workflow</h1>
            <p className="text-gray-600">{currentAssistant.name} • {currentOrg.name}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 bg-white border border-gray-200">
              <TabsTrigger value="approval-flow" className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700">
                <UserCheck className="w-4 h-4 mr-2" />
                Approval Flow
              </TabsTrigger>
              <TabsTrigger value="rule-based" className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700">
                <Zap className="w-4 h-4 mr-2" />
                Rule-Based Workflow
              </TabsTrigger>
            </TabsList>

            {/* Approval Flow Tab */}
            <TabsContent value="approval-flow" className="space-y-6">
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-purple-600" />
                    Approval Flow Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Basic Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                        Workflow Name
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        value={approvalFlowData.name}
                        onChange={(e) => updateApprovalFlowData("name", e.target.value)}
                        placeholder="e.g., Standard CapEx Approval"
                        className="mt-1"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="priority" className="text-sm font-medium text-gray-700">
                        Priority
                      </Label>
                      <Select value={approvalFlowData.priority} onValueChange={(value) => updateApprovalFlowData("priority", value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Low">Low</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="High">High</SelectItem>
                          <SelectItem value="Critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={approvalFlowData.description}
                      onChange={(e) => updateApprovalFlowData("description", e.target.value)}
                      placeholder="Describe the approval flow..."
                      className="mt-1"
                      rows={3}
                    />
                  </div>

                  {/* Approval Steps */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Approval Steps</h3>
                      <Button type="button" variant="outline" size="sm" onClick={addApprovalStep}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Step
                      </Button>
                    </div>
                    
                    <div className="space-y-4">
                      {approvalFlowData.steps.map((step, index) => (
                        <div key={step.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-purple-700">{step.order}</span>
                              </div>
                              <span className="font-medium text-gray-900">Step {step.order}</span>
                            </div>
                            {approvalFlowData.steps.length > 1 && (
                              <Button 
                                type="button" 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => removeApprovalStep(step.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <Label className="text-sm font-medium text-gray-700">Step Name</Label>
                              <Input
                                type="text"
                                value={step.name}
                                onChange={(e) => updateApprovalStep(step.id, "name", e.target.value)}
                                placeholder="e.g., Department Review"
                                className="mt-1"
                                required
                              />
                            </div>
                            <div>
                              <Label className="text-sm font-medium text-gray-700">Approver Role</Label>
                              <Input
                                type="text"
                                value={step.role}
                                onChange={(e) => updateApprovalStep(step.id, "role", e.target.value)}
                                placeholder="e.g., Department Head"
                                className="mt-1"
                                required
                              />
                            </div>
                            <div>
                              <Label className="text-sm font-medium text-gray-700">Estimated Days</Label>
                              <Input
                                type="number"
                                value={step.estimatedDays}
                                onChange={(e) => updateApprovalStep(step.id, "estimatedDays", parseInt(e.target.value))}
                                className="mt-1"
                                min="1"
                                required
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rules */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Rules</h3>
                      <Button type="button" variant="outline" size="sm" onClick={addRule}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Rule
                      </Button>
                    </div>
                    
                    <div className="space-y-3">
                      {approvalFlowData.rules.map((rule, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                          <div className="flex-1">
                            <Label className="text-sm font-medium text-gray-700">If</Label>
                            <Input
                              type="text"
                              value={rule.condition}
                              onChange={(e) => updateRule(index, "condition", e.target.value)}
                              placeholder="e.g., Amount < $1M"
                              className="mt-1"
                            />
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                          <div className="flex-1">
                            <Label className="text-sm font-medium text-gray-700">Then</Label>
                            <Input
                              type="text"
                              value={rule.action}
                              onChange={(e) => updateRule(index, "action", e.target.value)}
                              placeholder="e.g., Use Standard Flow"
                              className="mt-1"
                            />
                          </div>
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => removeRule(index)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Rule-Based Workflow Tab */}
            <TabsContent value="rule-based" className="space-y-6">
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-orange-600" />
                    Rule-Based Workflow Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Basic Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="ruleName" className="text-sm font-medium text-gray-700">
                        Workflow Name
                      </Label>
                      <Input
                        id="ruleName"
                        type="text"
                        value={ruleBasedData.name}
                        onChange={(e) => updateRuleBasedData("name", e.target.value)}
                        placeholder="e.g., Budget Threshold Rules"
                        className="mt-1"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="rulePriority" className="text-sm font-medium text-gray-700">
                        Priority
                      </Label>
                      <Select value={ruleBasedData.priority} onValueChange={(value) => updateRuleBasedData("priority", value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Low">Low</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="High">High</SelectItem>
                          <SelectItem value="Critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="ruleDescription" className="text-sm font-medium text-gray-700">
                      Description
                    </Label>
                    <Textarea
                      id="ruleDescription"
                      value={ruleBasedData.description}
                      onChange={(e) => updateRuleBasedData("description", e.target.value)}
                      placeholder="Describe the rule-based workflow..."
                      className="mt-1"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="automationLevel" className="text-sm font-medium text-gray-700">
                      Automation Level
                    </Label>
                    <Select value={ruleBasedData.automationLevel} onValueChange={(value) => updateRuleBasedData("automationLevel", value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Rules */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Rules</h3>
                      <Button type="button" variant="outline" size="sm" onClick={addRuleBasedRule}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Rule
                      </Button>
                    </div>
                    
                    <div className="space-y-3">
                      {ruleBasedData.rules.map((rule, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <span className="font-medium text-gray-900">Rule {index + 1}</span>
                            <Button 
                              type="button" 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => removeRuleBasedRule(index)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <Label className="text-sm font-medium text-gray-700">If</Label>
                              <Input
                                type="text"
                                value={rule.condition}
                                onChange={(e) => updateRuleBasedRule(index, "condition", e.target.value)}
                                placeholder="e.g., Amount < $10K"
                                className="mt-1"
                                required
                              />
                            </div>
                            <div>
                              <Label className="text-sm font-medium text-gray-700">Then</Label>
                              <Input
                                type="text"
                                value={rule.action}
                                onChange={(e) => updateRuleBasedRule(index, "action", e.target.value)}
                                placeholder="e.g., Auto-approve"
                                className="mt-1"
                                required
                              />
                            </div>
                            <div>
                              <Label className="text-sm font-medium text-gray-700">Priority</Label>
                              <Select value={rule.priority} onValueChange={(value) => updateRuleBasedRule(index, "priority", value)}>
                                <SelectTrigger className="mt-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Low">Low</SelectItem>
                                  <SelectItem value="Medium">Medium</SelectItem>
                                  <SelectItem value="High">High</SelectItem>
                                  <SelectItem value="Critical">Critical</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Triggers */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Triggers</h3>
                      <Button type="button" variant="outline" size="sm" onClick={addTrigger}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Trigger
                      </Button>
                    </div>
                    
                    <div className="space-y-3">
                      {ruleBasedData.triggers.map((trigger, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <div className="flex-1">
                            <Input
                              type="text"
                              value={trigger}
                              onChange={(e) => updateTrigger(index, e.target.value)}
                              placeholder="e.g., New Proposal Submitted"
                              className="mt-1"
                            />
                          </div>
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => removeTrigger(index)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/dashboard/${orgId}/assistants/${assistantId}/workflows`)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-purple-600 hover:bg-purple-700"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Save className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Create Workflow
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
} 