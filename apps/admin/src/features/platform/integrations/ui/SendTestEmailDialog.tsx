'use client';

/**
 * Send Test Email Dialog Component
 * 
 * Dialog for sending test emails via Outlook integration
 */

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Input,
  Label,
} from '@synteraiq/design-system';
import { Mail, Loader2 } from 'lucide-react';
import { outlookApiService } from '@/src/features/platform/integrations/services/outlook-api-service';
import { toast } from 'sonner';
import { outlookConnectionService } from '@/src/features/platform/integrations/services/outlook-connection-service';

interface SendTestEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SendTestEmailDialog({ open, onOpenChange }: SendTestEmailDialogProps) {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [subject, setSubject] = useState('Test Email from SynteraIQ');
  const [body, setBody] = useState(
    'This is a test email sent from the SynteraIQ platform using Outlook integration.\n\nIf you received this email, your Outlook connection is working correctly!'
  );
  const [isSending, setIsSending] = useState(false);

  // Pre-fill recipient email with connected user's email on open
  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      const connectedEmail = outlookConnectionService.getConnectedEmail();
      if (connectedEmail) {
        setRecipientEmail(connectedEmail);
      }
    }
    onOpenChange(newOpen);
  };

  const handleSend = async () => {
    // Validate inputs
    if (!recipientEmail.trim()) {
      toast.error('Please enter a recipient email address');
      return;
    }

    if (!subject.trim()) {
      toast.error('Please enter an email subject');
      return;
    }

    if (!body.trim()) {
      toast.error('Please enter email body');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipientEmail)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsSending(true);

    try {
      console.log('[Send Test Email] Sending test email...', {
        to: recipientEmail,
        subject,
      });

      // Send test email using backend service
      const result = await outlookApiService.sendEmail({
        to: [recipientEmail],
        subject,
        body,
        isHtml: false,
      });

      if (result.success) {
        toast.success('Test email sent successfully!', {
          description: `Email sent to ${recipientEmail}`,
        });
        
        // Close dialog on success
        onOpenChange(false);
        
        // Reset form
        setSubject('Test Email from SynteraIQ');
        setBody('This is a test email sent from the SynteraIQ platform using Outlook integration.\n\nIf you received this email, your Outlook connection is working correctly!');
      } else {
        toast.error('Failed to send test email', {
          description: result.error || 'Please try again',
        });
      }
    } catch (error: any) {
      console.error('[Send Test Email] Error:', error);
      toast.error('Failed to send test email', {
        description: error?.message || 'An unexpected error occurred',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <Mail className="w-4 h-4" />
            Send Test Email
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {/* Recipient Email */}
          <div className="space-y-2">
            <Label htmlFor="recipient" className="text-sm font-medium">
              Recipient Email
            </Label>
            <Input
              id="recipient"
              type="email"
              placeholder="recipient@example.com"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              className="h-9 text-sm"
              disabled={isSending}
            />
            <p className="text-xs text-gray-500">
              Email address where the test email will be sent
            </p>
          </div>

          {/* Subject */}
          <div className="space-y-2">
            <Label htmlFor="subject" className="text-sm font-medium">
              Subject
            </Label>
            <Input
              id="subject"
              type="text"
              placeholder="Email subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="h-9 text-sm"
              disabled={isSending}
            />
          </div>

          {/* Body */}
          <div className="space-y-2">
            <Label htmlFor="body" className="text-sm font-medium">
              Message
            </Label>
            <textarea
              id="body"
              placeholder="Email body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full min-h-[120px] px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              disabled={isSending}
            />
            <p className="text-xs text-gray-500">
              The message content of your test email
            </p>
          </div>

          {/* Real Email Notice */}
          <div className="bg-green-50 border border-green-200 rounded-md p-3">
            <p className="text-xs text-green-800">
              <strong>Real Email:</strong> This will send an actual email via your connected Outlook account. 
              The email will appear in your Sent Items folder.
            </p>
          </div>
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSending}
            className="h-9 text-sm"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={isSending}
            className="h-9 text-sm"
          >
            {isSending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Mail className="w-4 h-4 mr-2" />
                Send Test Email
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

