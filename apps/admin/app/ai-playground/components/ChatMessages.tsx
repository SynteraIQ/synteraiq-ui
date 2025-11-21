'use client'

import { Card, Text, Loading, Spacer } from '@geist-ui/core'
import { User, Cpu } from '@geist-ui/icons'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface ChatMessagesProps {
  messages: Message[]
  isLoading: boolean
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  if (messages.length === 0 && !isLoading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        textAlign: 'center',
        padding: '2rem'
      }}>
        <Text h3 style={{ color: 'var(--accents-6)' }}>
          👋 Welcome to AI Playground
        </Text>
        <Spacer h={0.5} />
        <Text type="secondary">
          Ask anything! Try asking about budgets, proposals, or get help with workflows.
        </Text>
        <Spacer h={1.5} />
        
        {/* Example prompts */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <ExamplePrompt text="Show my recent budgets" />
          <ExamplePrompt text="Help me create a proposal" />
          <ExamplePrompt text="What can you do?" />
        </div>
      </div>
    )
  }

  return (
    <div style={{ 
      maxWidth: '900px', 
      margin: '0 auto',
      width: '100%',
      paddingTop: '2rem'
    }}>
      {messages.map((message, index) => (
        <div key={message.id || index} style={{ marginBottom: '2rem' }}>
          <MessageBubble message={message} />
        </div>
      ))}
      
      {isLoading && (
        <div style={{ 
          display: 'flex', 
          alignItems: 'flex-start', 
          gap: '0.75rem',
          marginBottom: '2rem'
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Cpu size={18} color="white" />
          </div>
          <div style={{ 
            flex: 1,
            padding: '1rem',
            background: 'var(--accents-1)',
            borderRadius: '8px',
            border: '1px solid var(--accents-2)'
          }}>
            <Loading />
          </div>
        </div>
      )}
    </div>
  )
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'
  
  return (
    <div style={{
      display: 'flex',
      gap: '0.75rem',
      alignItems: 'flex-start',
      width: '100%'
    }}>
      {/* Avatar */}
      <div style={{
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        background: isUser 
          ? 'var(--accents-2)' 
          : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        marginTop: '0.25rem'
      }}>
        {isUser ? (
          <User size={18} color="var(--accents-6)" />
        ) : (
          <Cpu size={18} color="white" />
        )}
      </div>

      {/* Message content */}
      <div style={{
        flex: 1,
        minWidth: 0, // Allow text to wrap
      }}>
        <div style={{
          padding: '0.875rem 1rem',
          background: isUser ? 'var(--accents-1)' : 'var(--background)',
          border: isUser ? 'none' : '1px solid var(--accents-2)',
          borderRadius: '12px',
          lineHeight: '1.6',
          fontSize: '0.9375rem',
          color: 'var(--accents-8)',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word'
        }}>
          {message.content}
        </div>
      </div>
    </div>
  )
}

function ExamplePrompt({ text }: { text: string }) {
  return (
    <button
      onClick={() => {
        // This will be handled by parent component
        const event = new CustomEvent('example-prompt-click', { detail: { text } })
        window.dispatchEvent(event)
      }}
      style={{
        padding: '0.5rem 1rem',
        background: 'var(--accents-1)',
        border: '1px solid var(--accents-2)',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '0.875rem',
        color: 'var(--accents-7)',
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'var(--accents-2)'
        e.currentTarget.style.borderColor = 'var(--accents-3)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'var(--accents-1)'
        e.currentTarget.style.borderColor = 'var(--accents-2)'
      }}
    >
      {text}
    </button>
  )
}

