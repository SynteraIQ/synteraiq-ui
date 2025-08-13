"use client";

import React from "react";
import { useRouter } from "next/navigation";

import { useProposalForm } from './useProposalForm';
import { Button } from "@synteraiq/design-system/shadcn/button";
import { Card, CardHeader, CardTitle, CardContent } from "@synteraiq/design-system/shadcn/card";
import { Separator } from "@synteraiq/design-system/shadcn/separator";
import { ArrowLeft, Sparkles, Save, Send } from 'lucide-react';
import { toast } from "sonner";
import { CategorySelector } from "./CategorySelector";
import { FileUploadArea } from "./FileUploadArea";
import { ProposalFormField } from "./ProposalFormField";

export default function CapexForm() {
  const router = useRouter();
  const {
    formData,
    fieldConfidence,
    isAutoFilling,
    isDraft,
    updateField,
    addAttachment,
    removeAttachment,
    autoFillWithAI,
    saveAsDraft,
    submitProposal,
    resetForm
  } = useProposalForm();

  const handleBack = () => {
    router.push("/agents/proposal");
  };

  const handleSaveDraft = () => {
    const success = saveAsDraft();
    if (success) {
      toast.success("Draft saved successfully");
    }
  };

  const handleSubmit = () => {
    const success = submitProposal();
    if (success) {
      toast.success("Proposal submitted for approval");
      router.push("/proposals");
    }
  };

  const handleAutoFill = async () => {
    toast.info("AI is analyzing your documents...");
    await autoFillWithAI();
    toast.success("Auto-fill completed with AI suggestions");
  };

  const handleTryAnother = (field: keyof typeof formData) => {
    // Simulate getting another suggestion
    toast.info(`Getting alternative suggestion for ${field}...`);
    // In a real app, this would call an API for alternative suggestions
  };

  const handleKeep = (field: keyof typeof formData) => {
    toast.success(`Accepted suggestion for ${field}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="mb-4 -ml-2 hover:bg-gray-100"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Agent Selection
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Create New Proposal
            </h1>
            <p className="text-gray-600 mt-2">
              Fill in the details below or use AI to auto-generate from documents
            </p>
          </div>
        </div>

        {/* Category Selection */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <CategorySelector
              value={formData.category}
              onChange={(value) => updateField('category', value)}
            />
          </CardContent>
        </Card>

        {/* File Upload */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Documents</CardTitle>
          </CardHeader>
          <CardContent>
            <FileUploadArea
              files={formData.attachments}
              onFilesAdd={addAttachment}
              onFileRemove={removeAttachment}
            />
            {formData.attachments.length > 0 && (
              <Button
                onClick={handleAutoFill}
                disabled={isAutoFilling}
                className="mt-4 w-full"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {isAutoFilling ? "Analyzing documents..." : "Auto-Fill with AI"}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Proposal Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Proposal Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <ProposalFormField
              label="Project Name"
              value={formData.projectName}
              onChange={(value) => updateField('projectName', value)}
              confidence={fieldConfidence.projectName}
              isAutoFilling={isAutoFilling}
              placeholder="Enter project name"
              onTryAnother={() => handleTryAnother('projectName')}
              onKeep={() => handleKeep('projectName')}
            />

            <ProposalFormField
              label="Description"
              value={formData.description}
              onChange={(value) => updateField('description', value)}
              confidence={fieldConfidence.description}
              isAutoFilling={isAutoFilling}
              multiline
              placeholder="Describe the project objectives and scope"
              onTryAnother={() => handleTryAnother('description')}
              onKeep={() => handleKeep('description')}
            />

            <ProposalFormField
              label="Budget Amount"
              value={formData.budgetAmount}
              onChange={(value) => updateField('budgetAmount', value)}
              confidence={fieldConfidence.budgetAmount}
              isAutoFilling={isAutoFilling}
              placeholder="Enter budget amount"
              onTryAnother={() => handleTryAnother('budgetAmount')}
              onKeep={() => handleKeep('budgetAmount')}
            />

            <ProposalFormField
              label="ROI Analysis"
              value={formData.roi}
              onChange={(value) => updateField('roi', value)}
              confidence={fieldConfidence.roi}
              isAutoFilling={isAutoFilling}
              placeholder="Expected return on investment"
              onTryAnother={() => handleTryAnother('roi')}
              onKeep={() => handleKeep('roi')}
            />

            <ProposalFormField
              label="Implementation Timeline"
              value={formData.timeline}
              onChange={(value) => updateField('timeline', value)}
              confidence={fieldConfidence.timeline}
              isAutoFilling={isAutoFilling}
              placeholder="Project timeline and milestones"
              onTryAnother={() => handleTryAnother('timeline')}
              onKeep={() => handleKeep('timeline')}
            />

            <ProposalFormField
              label="Risk Assessment"
              value={formData.riskAssessment}
              onChange={(value) => updateField('riskAssessment', value)}
              confidence={fieldConfidence.riskAssessment}
              isAutoFilling={isAutoFilling}
              multiline
              placeholder="Identify potential risks and mitigation strategies"
              onTryAnother={() => handleTryAnother('riskAssessment')}
              onKeep={() => handleKeep('riskAssessment')}
            />
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={resetForm}
          >
            Clear Form
          </Button>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleSaveDraft}
            >
              <Save className="h-4 w-4 mr-2" />
              Save as Draft
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!formData.projectName || !formData.budgetAmount}
            >
              <Send className="h-4 w-4 mr-2" />
              Submit for Approval
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}