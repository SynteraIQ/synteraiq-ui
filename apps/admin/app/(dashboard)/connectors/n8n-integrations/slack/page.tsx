/**
 * Slack n8n Integration - Form-based Setup
 * 
 * Users fill a simple form → We create n8n workflow automatically
 * They never see n8n complexity!
 */

'use client';

import React, { useState } from 'react';
import { Button, Card, Input, Label } from '@synteraiq/design-system';
import { ArrowLeft, CheckCircle2, AlertCircle, Loader2, Zap, Copy, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { fetchClient } from '@/src/utils/api-client';
import { useMutation } from '@tanstack/react-query';

interface WorkflowResult {
  success: boolean;
  workflow_id?: string;
  workflow_name?: string;
  webhook_url?: string;
  webhook_path?: string;
  error?: string;
  note?: string;
}

const TEMPLATES = [
  {
    id: 'send_message',
    name: 'Send Messages',
    icon: '📤',
    description: 'Send messages to Slack channels',
    popular: true
  },
  {
    id: 'notification',
    name: 'Notifications',
    icon: '🔔',
    description: 'Send formatted notifications (info, success, warning, error)',
    popular: true
  }
];

export default function SlackN8nIntegration() {
  const [step, setStep] = useState<'templates' | 'configure' | 'success'>('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [workflowResult, setWorkflowResult] = useState<WorkflowResult | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    webhook_token: '',
    default_channel: '',
    notification_type: 'info'
  });

  const createWorkflowMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetchClient('/n8n-integrations/slack/create', {
        method: 'POST',
        authRequired: true,
        body: JSON.stringify(data)
      });
      return await response.json();
    },
    onSuccess: (result) => {
      setWorkflowResult(result);
      if (result.success) {
        setStep('success');
      }
    }
  });

  const activateWorkflowMutation = useMutation({
    mutationFn: async (workflowId: string) => {
      const response = await fetchClient(`/n8n-integrations/workflows/${workflowId}/activate`, {
        method: 'POST',
        authRequired: true
      });
      return await response.json();
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const requestData = {
      template: selectedTemplate.id,
      name: formData.name || `Slack ${selectedTemplate.name}`,
      webhook_token: formData.webhook_token,
      default_channel: formData.default_channel,
      notification_type: formData.notification_type
    };

    createWorkflowMutation.mutate(requestData);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Step 1: Template Selection
  if (step === 'templates') {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <Link href="/connectors" className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Connectors
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Slack Integration (via n8n)</h1>
          <p className="text-gray-600">
            Choose how you want to use Slack. We'll create the workflow automatically.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {TEMPLATES.map(template => (
            <Card
              key={template.id}
              className="cursor-pointer hover:border-blue-500 hover:shadow-lg transition-all"
              onClick={() => {
                setSelectedTemplate(template);
                setStep('configure');
              }}
            >
              <div className="p-6">
                <div className="text-4xl mb-4">{template.icon}</div>
                <h3 className="text-xl font-bold mb-2">{template.name}</h3>
                <p className="text-gray-600 text-sm">{template.description}</p>
                {template.popular && (
                  <div className="mt-4">
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">Popular</span>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-8 p-4 bg-gray-100 rounded-lg">
          <p className="text-sm text-gray-600">
            <strong>How it works:</strong> Fill a simple form → We create an n8n workflow for you → AI can trigger it
          </p>
        </div>

        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> You need to have n8n configured first.{' '}
            <Link href="/connectors" className="underline">
              Go to connectors
            </Link>{' '}
            and enable n8n if you haven't already.
          </p>
        </div>
      </div>
    );
  }

  // Step 2: Configuration Form
  if (step === 'configure') {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="mb-6">
          <button
            onClick={() => setStep('templates')}
            className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Templates
          </button>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="text-4xl">{selectedTemplate.icon}</div>
            <div>
              <h1 className="text-2xl font-bold">Configure {selectedTemplate.name}</h1>
              <p className="text-gray-600">{selectedTemplate.description}</p>
            </div>
          </div>
        </div>

        <Card>
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="name">Workflow Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={`Slack ${selectedTemplate.name}`}
                />
                <p className="text-sm text-gray-500 mt-1">
                  Give your workflow a descriptive name
                </p>
              </div>

              {selectedTemplate.id === 'send_message' && (
                <div>
                  <Label htmlFor="default_channel">Default Channel (Optional)</Label>
                  <Input
                    id="default_channel"
                    value={formData.default_channel}
                    onChange={(e) => setFormData({ ...formData, default_channel: e.target.value })}
                    placeholder="#general"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Leave empty to specify channel when triggering
                  </p>
                </div>
              )}

              {selectedTemplate.id === 'notification' && (
                <>
                  <div>
                    <Label htmlFor="channel">Channel *</Label>
                    <Input
                      id="channel"
                      value={formData.default_channel}
                      onChange={(e) => setFormData({ ...formData, default_channel: e.target.value })}
                      placeholder="#notifications"
                      required
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Which channel to send notifications to
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="notification_type">Notification Type</Label>
                    <select
                      id="notification_type"
                      value={formData.notification_type}
                      onChange={(e) => setFormData({ ...formData, notification_type: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                    >
                      <option value="info">ℹ️ Info</option>
                      <option value="success">✅ Success</option>
                      <option value="warning">⚠️ Warning</option>
                      <option value="error">❌ Error</option>
                    </select>
                  </div>
                </>
              )}

              {createWorkflowMutation.error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-red-800">
                    {(createWorkflowMutation.error as any)?.message || 'Failed to create workflow'}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={createWorkflowMutation.isPending}
                  className="flex-1"
                >
                  {createWorkflowMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating Workflow...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Create Workflow
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </Card>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>What happens next:</strong>
          </p>
          <ol className="mt-2 text-sm text-blue-700 list-decimal list-inside space-y-1">
            <li>We create an n8n workflow for you</li>
            <li>You'll get a webhook URL to trigger it</li>
            <li>Configure Slack credentials in n8n (one-time setup)</li>
            <li>Activate the workflow</li>
            <li>AI can now use it!</li>
          </ol>
        </div>
      </div>
    );
  }

  // Step 3: Success
  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Workflow Created!</h1>
        <p className="text-gray-600">
          Your Slack workflow has been created successfully
        </p>
      </div>

      {workflowResult && (
        <div className="space-y-6">
          <Card>
            <div className="p-6 space-y-4">
              <div>
                <Label className="text-sm text-gray-600">Workflow Name</Label>
                <p className="font-medium">{workflowResult.workflow_name}</p>
              </div>

              <div>
                <Label className="text-sm text-gray-600">Workflow ID</Label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-gray-100 px-3 py-2 rounded text-sm">
                    {workflowResult.workflow_id}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(workflowResult.workflow_id!)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {workflowResult.webhook_url && (
                <div>
                  <Label className="text-sm text-gray-600">Webhook URL</Label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-gray-100 px-3 py-2 rounded text-sm break-all">
                      {workflowResult.webhook_url}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(workflowResult.webhook_url!)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {workflowResult.note && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>⚠️ Important:</strong> {workflowResult.note}
              </p>
            </div>
          )}

          <Card>
            <div className="p-6">
              <h3 className="font-bold mb-4">Next Steps:</h3>
              <ol className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xs font-bold">
                    1
                  </span>
                  <div>
                    <strong>Configure Slack Credentials in n8n</strong>
                    <p className="text-gray-600 mt-1">
                      Open n8n → Find your workflow → Add Slack credentials (one-time setup)
                    </p>
                    <a
                      href="http://localhost:5678"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline flex items-center gap-1 mt-2"
                    >
                      Open n8n <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xs font-bold">
                    2
                  </span>
                  <div>
                    <strong>Activate the Workflow</strong>
                    <p className="text-gray-600 mt-1">
                      Click the button below to activate your workflow
                    </p>
                    <Button
                      onClick={() => activateWorkflowMutation.mutate(workflowResult.workflow_id!)}
                      disabled={activateWorkflowMutation.isPending}
                      className="mt-2"
                      size="sm"
                    >
                      {activateWorkflowMutation.isPending ? 'Activating...' : 'Activate Workflow'}
                    </Button>
                    {activateWorkflowMutation.isSuccess && (
                      <p className="text-green-600 text-sm mt-2">✅ Workflow activated!</p>
                    )}
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xs font-bold">
                    3
                  </span>
                  <div>
                    <strong>Test it via AI or MCP</strong>
                    <p className="text-gray-600 mt-1">
                      Use the trigger_webhook tool with your webhook path
                    </p>
                    <code className="block bg-gray-100 p-3 rounded text-xs mt-2">
                      {JSON.stringify({
                        webhook_path: workflowResult.webhook_path,
                        payload: selectedTemplate.id === 'notification' 
                          ? { title: "Test", message: "Hello from AI!" }
                          : { channel: "#general", text: "Hello!" }
                      }, null, 2)}
                    </code>
                  </div>
                </li>
              </ol>
            </div>
          </Card>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setStep('templates');
                setSelectedTemplate(null);
                setWorkflowResult(null);
                setFormData({ name: '', webhook_token: '', default_channel: '', notification_type: 'info' });
              }}
              className="flex-1"
            >
              Create Another
            </Button>
            <Link href="/connectors" className="flex-1">
              <Button className="w-full">
                Back to Connectors
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
