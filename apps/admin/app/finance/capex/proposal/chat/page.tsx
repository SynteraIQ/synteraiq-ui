'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ProposalConversation from '../components/ProposalConversation';
import { ProposalInsightsPanel } from '../components/ProposalInsightsPanel';
import { CapexChatFrame } from '../../components/CapexChatFrame';
import { useLatestProposalSession } from '@/shared/fetch/capex/useLatestProposalSession';
import { ChatProvider } from "@synteraiq/design-system/components/ai-chat/ChatProvider";

export default function ProposalChatPage() {
  const [snapshot, setSnapshot] = useState<any>(null);
  const [sessionId, setSessionId] = useState('');
  const params = useSearchParams();

  const paramSession = params.get('session') || undefined;
  const action = params.get('action') || undefined;

  const { data: latestSessionId } = useLatestProposalSession();
  const initialSessionId = useMemo(() => {
    if (paramSession) return paramSession;
    if (action === 'resume') return latestSessionId ?? undefined;
    return undefined;
  }, [paramSession, action, latestSessionId]);

  return (
    <ChatProvider>
      <CapexChatFrame
        left={
          <ProposalConversation
            initialSessionId={initialSessionId}
            onState={(s, sid) => { setSnapshot(s); if (sid) setSessionId(sid); }}
          />
        }
        right={<ProposalInsightsPanel snapshot={snapshot} sessionId={sessionId} />}
      />
    </ChatProvider>
  );
}
