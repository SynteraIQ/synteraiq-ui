'use client'

import { FileUp, Clipboard, Globe } from 'lucide-react'

export function ActionButtonsBar() {
  const actions = [
    {
      icon: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <div style={{ 
            width: '20px', 
            height: '20px', 
            borderRadius: '4px',
            background: 'linear-gradient(135deg, #4CAF50 0%, #2196F3 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '10px',
            fontWeight: 'bold',
            color: 'white'
          }}>
            Z
          </div>
          <div style={{ 
            width: '20px', 
            height: '20px', 
            borderRadius: '4px',
            background: 'linear-gradient(135deg, #2196F3 0%, #9C27B0 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '10px',
            fontWeight: 'bold',
            color: 'white',
            marginLeft: '-6px'
          }}>
            M
          </div>
        </div>
      ),
      label: 'Integrations',
      onClick: () => console.log('Integrations clicked')
    },
    {
      icon: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <FileUp size={18} />
          <span style={{ fontSize: '1.125rem' }}>📷</span>
        </div>
      ),
      label: 'Upload Files',
      onClick: () => {
        const input = document.createElement('input')
        input.type = 'file'
        input.multiple = true
        input.onchange = (e: any) => {
          const files = Array.from(e.target?.files || [])
          console.log('Files selected:', files)
        }
        input.click()
      }
    },
    {
      icon: <Clipboard size={18} />,
      label: 'Paste Content',
      onClick: async () => {
        try {
          const text = await navigator.clipboard.readText()
          console.log('Pasted:', text)
        } catch (err) {
          console.error('Failed to read clipboard:', err)
        }
      }
    },
    {
      icon: <Globe size={18} />,
      label: 'Add URL',
      onClick: () => {
        const url = prompt('Enter URL:')
        if (url) {
          console.log('URL added:', url)
        }
      }
    }
  ]

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '1rem',
      marginTop: '1.5rem',
      flexWrap: 'wrap'
    }}>
      {actions.map((action, index) => (
        <button
          key={index}
          onClick={action.onClick}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            padding: '0.75rem 1.25rem',
            background: 'var(--geist-background)',
            border: '1px solid var(--accents-2)',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.9375rem',
            fontWeight: 500,
            color: 'var(--geist-foreground)',
            transition: 'all 0.15s ease',
            boxShadow: 'var(--shadow-small)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--accents-1)'
            e.currentTarget.style.borderColor = 'var(--accents-3)'
            e.currentTarget.style.transform = 'translateY(-1px)'
            e.currentTarget.style.boxShadow = 'var(--shadow-medium)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--geist-background)'
            e.currentTarget.style.borderColor = 'var(--accents-2)'
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = 'var(--shadow-small)'
          }}
        >
          {action.icon}
          <span>{action.label}</span>
        </button>
      ))}
    </div>
  )
}

