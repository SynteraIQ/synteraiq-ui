'use client';

import React from 'react';
import { ChatProvider } from '@synteraiq/design-system/components/ai-chat/ChatProvider';
import ProposalConversation from '../components/ProposalConversation';
import { ProposalInsightsPanel } from '../components/ProposalInsightsPanel';
import { CapexChatFrame } from '../../components/CapexChatFrame';

export default function ProposalPage() {
  const [stateSnapshot, setStateSnapshot] = React.useState(null);
  const [sessionId, setSessionId] = React.useState<string | undefined>();

  return (
    <ChatProvider>
      <CapexChatFrame
        left={
          <ProposalConversation
            onState={(snapshot, id) => {
              setStateSnapshot(snapshot);
              setSessionId(id);
            }}
          />
        }
        right={<ProposalInsightsPanel snapshot={stateSnapshot} sessionId={sessionId || ''} />}
      />
    </ChatProvider>
  );
}