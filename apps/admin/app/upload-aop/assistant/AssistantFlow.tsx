'use client';

import { Flow, FlowHeader } from '@synteraiq/design-system';
import { approvalsNavigation, capexNavigation } from '../../../shared/flows/NavigationFlow';

export default function AssistantFlow({ onDownloadAOPTemplate }: { onDownloadAOPTemplate?: () => void }) {

  const initialOptions = [
    capexNavigation,
    approvalsNavigation
  ];

  return (
    <div className="space-y-3">
      <FlowHeader title='AOP Assistant' description='How can I help you today?' />
      <Flow options={initialOptions} />
    </div>
  );
}