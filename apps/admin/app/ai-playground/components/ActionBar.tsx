'use client'

import { Button, Tooltip } from '@geist-ui/core'

export function ActionBar() {
  const actions = [
    {
      icon: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 6v6l4 2"/>
          </svg>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.5 2.474L23 12l-5.5 9.526h-11L1 12l5.5-9.526h11z"/>
          </svg>
        </div>
      ),
      label: 'Integrations',
      onClick: () => alert('Integrations coming soon!')
    },
    {
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      ),
      label: 'Upload Files',
      onClick: () => {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = '*/*'
        input.onchange = (e: any) => {
          const file = e.target?.files?.[0]
          if (file) {
            console.log('File selected:', file.name)
            // TODO: Handle file upload
          }
        }
        input.click()
      }
    },
    {
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"/>
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
        </svg>
      ),
      label: 'Paste Content',
      onClick: async () => {
        try {
          const text = await navigator.clipboard.readText()
          console.log('Pasted:', text)
          // TODO: Handle pasted content
        } catch (err) {
          console.error('Failed to read clipboard:', err)
        }
      }
    },
    {
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="2" y1="12" x2="22" y2="12"/>
          <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
        </svg>
      ),
      label: 'Add URL',
      onClick: () => {
        const url = prompt('Enter URL:')
        if (url) {
          console.log('URL added:', url)
          // TODO: Handle URL input
        }
      }
    }
  ]

  return (
    <div style={{
      display: 'flex',
      gap: '0.5rem',
      padding: '0.5rem 0'
    }}>
      {actions.map((action, index) => (
        <Tooltip key={index} text={action.label} placement="top">
          <Button
            auto
            scale={0.75}
            px={0.75}
            onClick={action.onClick}
            style={{
              background: 'var(--accents-1)',
              color: 'var(--accents-6)',
              border: '1px solid var(--accents-2)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            {action.icon}
            <span style={{ fontSize: '0.875rem' }}>{action.label}</span>
          </Button>
        </Tooltip>
      ))}
    </div>
  )
}

