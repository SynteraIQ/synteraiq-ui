'use client'

import { useState, useEffect, useRef } from 'react'
import { useChat } from 'ai/react'
import { Page, Text, Spacer, Button, Modal } from '@geist-ui/core'
import { Settings } from 'lucide-react'
import { CursorChatInput } from './components/CursorChatInput'
import { ChatMessages } from './components/ChatMessages'
import { AgentSelector } from './components/AgentSelector'
import { ActionButtonsBar } from './components/ActionButtonsBar'
import { AnyMention } from './types/mention.types'

export default function AIPlaygroundPage() {
  const [showAgentSelector, setShowAgentSelector] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState('general')
  const [selectedModel, setSelectedModel] = useState('auto')
  const [currentMentions, setCurrentMentions] = useState<AnyMention[]>([])
  const abortControllerRef = useRef<AbortController | null>(null)
  
  // Use Vercel AI SDK's useChat hook for better UX
  const { messages, input, setInput, handleSubmit, isLoading, error, stop } = useChat({
    api: '/api/chat',
    onError: (error) => {
      console.error('Chat error:', error)
    },
    body: {
      agent_type: selectedAgent,
      model_id: selectedModel,
      mentions: currentMentions,
    },
  })

  return (
    <>
      <style jsx global>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
      <Page style={{ padding: 0, height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Page.Header style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <Text h2 style={{ margin: 0 }}>🎪 AI Playground</Text>
            <Text type="secondary" small>
              Test and explore AI capabilities with your backend
            </Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {showAgentSelector && (
              <AgentSelector 
                selectedAgent={selectedAgent} 
                onAgentChange={setSelectedAgent} 
              />
            )}
            <Button
              auto
              icon={<Settings size={18} />}
              scale={0.75}
              type="secondary"
              onClick={() => setShowSettings(true)}
            />
          </div>
        </div>
      </Page.Header>

      <Spacer h={1} />

      <div style={{ 
        flex: 1, 
        overflow: 'auto', 
        padding: '0 1.5rem',
        marginBottom: '1rem',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <ChatMessages messages={messages} isLoading={isLoading} />
      </div>

      <div style={{ 
        borderTop: '1px solid var(--accents-2)',
        padding: '2rem 1.5rem',
        background: 'var(--background)'
      }}>
        <CursorChatInput
          value={input}
          onChange={setInput}
          onSend={(mentions) => {
            setCurrentMentions(mentions)
            handleSubmit()
          }}
          onStop={stop}
          isLoading={isLoading}
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
        />
        <ActionButtonsBar />
      </div>

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        onClose={() => setShowSettings(false)}
        width="400px"
      >
        <Modal.Title>Settings</Modal.Title>
        <Modal.Content>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text>Show Agent Selector</Text>
              <Button
                auto
                scale={0.75}
                type={showAgentSelector ? 'success' : 'default'}
                onClick={() => setShowAgentSelector(!showAgentSelector)}
              >
                {showAgentSelector ? 'ON' : 'OFF'}
              </Button>
            </div>
          </div>
        </Modal.Content>
      </Modal>
    </Page>
    </>
  )
}

