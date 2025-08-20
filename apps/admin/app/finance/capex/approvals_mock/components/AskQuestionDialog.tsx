'use client';

import React, { useState } from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { X, MessageSquare, Send } from 'lucide-react';

interface AskQuestionDialogProps {
  approval: any;
  onSubmit: (question: string) => void;
  onCancel: () => void;
}

export function AskQuestionDialog({ approval, onSubmit, onCancel }: AskQuestionDialogProps) {
  const [question, setQuestion] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');

  const questionTemplates = [
    'What are the multi-year cost projections for this proposal?',
    'Can you provide more details on the ROI calculations?',
    'What are the alternative solutions considered?',
    'How does this align with our strategic objectives?',
    'What are the key risks and mitigation strategies?',
    'Can you clarify the vendor selection process?',
    'What is the impact if we delay this approval?',
    'Are there any dependencies on other projects?'
  ];

  const handleSubmit = () => {
    const finalQuestion = question || selectedTemplate;
    if (!finalQuestion.trim()) return;
    
    onSubmit(finalQuestion);
  };

  const handleTemplateClick = (template: string) => {
    setSelectedTemplate(template);
    setQuestion(template);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl bg-background shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Ask a Question</h3>
            <p className="text-xs text-muted-foreground mt-1">
              About: {approval.proposal_name}
            </p>
          </div>
          <button
            onClick={onCancel}
            className="p-1 hover:bg-muted rounded-lg transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Question Templates */}
          <div>
            <label className="text-sm font-medium text-foreground flex items-center gap-2 mb-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              Common Questions
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {questionTemplates.map((template, index) => (
                <button
                  key={index}
                  onClick={() => handleTemplateClick(template)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-all ${
                    selectedTemplate === template
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'border-border hover:bg-muted hover:border-primary/30'
                  }`}
                >
                  {template}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Question */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Your Question
            </label>
            <textarea
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                setSelectedTemplate('');
              }}
              placeholder="Type your question here..."
              className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
              rows={4}
            />
            <p className="text-xs text-muted-foreground mt-1">
              The requester will be notified and asked to provide a response
            </p>
          </div>

          {/* Previous Questions */}
          {approval.questions && approval.questions.length > 0 && (
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Previously Asked Questions
              </label>
              <div className="space-y-2 max-h-32 overflow-y-auto border rounded-lg p-2">
                {approval.questions.map((q: any) => (
                  <div key={q.id} className="text-xs">
                    <p className="font-medium">{q.question}</p>
                    <p className="text-muted-foreground">
                      Asked by {q.asked_by} • {q.status}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t">
          <Button
            variant="outline"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!question.trim() && !selectedTemplate}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Send className="h-4 w-4 mr-1" />
            Send Question
          </Button>
        </div>
      </Card>
    </div>
  );
}