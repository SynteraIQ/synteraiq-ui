'use client';

/**
 * Send Test Teams Message Dialog Component
 * 
 * Dialog for sending test messages via Microsoft Teams integration
 */

import { useState, useEffect } from 'react';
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
import { MessageSquare, Loader2 } from 'lucide-react';
import { teamsApiService } from '@/src/features/platform/integrations/services/teams-api-service';
import { toast } from 'sonner';
import { azureAuthService } from '@/src/features/platform/integrations/services/azure-auth-service';

interface SendTestTeamsMessageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SendTestTeamsMessageDialog({ open, onOpenChange }: SendTestTeamsMessageDialogProps) {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [message, setMessage] = useState(
    'This is a test message sent from the SynteraIQ platform using Microsoft Teams integration.\n\nIf you received this message, your Teams connection is working correctly! ✅'
  );
  const [isSending, setIsSending] = useState(false);

  // Pre-fill recipient email with current user's email on open
  useEffect(() => {
    if (open) {
      const loadCurrentUserEmail = async () => {
        try {
          const user = await azureAuthService.getCurrentUser();
          if (user?.email) {
            setRecipientEmail(user.email);
          }
        } catch (error) {
          console.error('[Send Test Teams Message] Failed to load user email:', error);
        }
      };
      loadCurrentUserEmail();
    }
  }, [open]);

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // Reset form when closing
      setMessage('This is a test message sent from the SynteraIQ platform using Microsoft Teams integration.\n\nIf you received this message, your Teams connection is working correctly! ✅');
    }
    onOpenChange(newOpen);
  };

  const handleSend = async () => {
    // Validate inputs
    if (!recipientEmail.trim()) {
      toast.error('Please enter a recipient email address');
      return;
    }

    if (!message.trim()) {
      toast.error('Please enter a message');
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
      console.log('[Send Test Teams Message] Sending test message...', {
        to: recipientEmail,
      });

      // Send test message using backend service
      const result = await teamsApiService.sendTeamsMessage({
        recipientEmail,
        message,
        contentType: 'text',
      });

      if (result.success) {
        toast.success('Test Teams message sent successfully!', {
          description: `Message sent to ${recipientEmail}`,
        });
        
        // Close dialog on success
        onOpenChange(false);
        
        // Reset form
        setMessage('This is a test message sent from the SynteraIQ platform using Microsoft Teams integration.\n\nIf you received this message, your Teams connection is working correctly! ✅');
      } else {
        toast.error('Failed to send test Teams message', {
          description: result.error || 'Please try again',
        });
      }
    } catch (error: any) {
      console.error('[Send Test Teams Message] Error:', error);
      toast.error('Failed to send test Teams message', {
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
            <MessageSquare className="w-4 h-4" />
            Send Test Teams Message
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
              Email address of the recipient (must be in same organization). A 1:1 Teams chat will be created or used if it already exists.
            </p>
          </div>

          {/* Message */}
          <div className="space-y-2">
            <Label htmlFor="message" className="text-sm font-medium">
              Message
            </Label>
            <textarea
              id="message"
              placeholder="Your message content"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full min-h-[120px] px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              disabled={isSending}
            />
            <p className="text-xs text-gray-500">
              The message content that will be sent via Teams
            </p>
          </div>

          {/* Real Message Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
            <p className="text-xs text-blue-800">
              <strong>Real Message:</strong> This will send an actual Teams message via your connected Microsoft 365 account. 
              The message will appear in your Teams chat with the recipient.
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
                <MessageSquare className="w-4 h-4 mr-2" />
                Send Test Message
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

