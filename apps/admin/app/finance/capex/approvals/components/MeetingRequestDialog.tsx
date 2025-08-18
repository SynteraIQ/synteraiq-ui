'use client';

import React, { useState } from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { X, Calendar, Clock, Users, MessageSquare } from 'lucide-react';

interface MeetingRequestDialogProps {
  approval: any;
  onConfirm: (meetingData: any) => void;
  onCancel: () => void;
}

export function MeetingRequestDialog({ approval, onConfirm, onCancel }: MeetingRequestDialogProps) {
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [purpose, setPurpose] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  const timeSlots = [
    'Tomorrow 10:00 AM - 10:30 AM',
    'Tomorrow 2:00 PM - 2:30 PM',
    'Tomorrow 4:00 PM - 4:30 PM',
    'Day after 10:00 AM - 10:30 AM',
    'Day after 3:00 PM - 3:30 PM',
  ];

  const purposeOptions = [
    'Need more information about ROI',
    'Discuss budget allocation',
    'Review technical requirements',
    'Clarify business justification',
    'Other concerns'
  ];

  const handleSubmit = () => {
    if (!selectedTimeSlot || !purpose) return;
    
    onConfirm({
      timeSlot: selectedTimeSlot,
      purpose,
      additionalNotes,
      requester: approval.requester,
      proposalId: approval.id
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg bg-background shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Request Meeting</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Schedule a meeting with {approval.requester} about {approval.proposal_name}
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
          {/* Time Slot Selection */}
          <div>
            <label className="text-sm font-medium text-foreground flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-primary" />
              Select Time Slot
            </label>
            <div className="space-y-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  onClick={() => setSelectedTimeSlot(slot)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-all ${
                    selectedTimeSlot === slot
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'border-border hover:bg-muted hover:border-primary/30'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Clock className="h-3 w-3" />
                    {slot}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Purpose Selection */}
          <div>
            <label className="text-sm font-medium text-foreground flex items-center gap-2 mb-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              Meeting Purpose
            </label>
            <div className="space-y-2">
              {purposeOptions.map((option) => (
                <button
                  key={option}
                  onClick={() => setPurpose(option)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-all ${
                    purpose === option
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'border-border hover:bg-muted hover:border-primary/30'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Additional Notes (Optional)
            </label>
            <textarea
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="Any specific points you'd like to discuss..."
              className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
              rows={3}
            />
          </div>

          {/* Participants Info */}
          <div className="bg-muted/50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Users className="h-3 w-3" />
              <span>Participants: You, {approval.requester}, {approval.current_approver}</span>
            </div>
          </div>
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
            disabled={!selectedTimeSlot || !purpose}
            className="bg-orange-600 hover:bg-orange-700 text-white"
          >
            Send Meeting Request
          </Button>
        </div>
      </Card>
    </div>
  );
}