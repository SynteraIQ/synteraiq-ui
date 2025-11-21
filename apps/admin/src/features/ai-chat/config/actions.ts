import { FileUp, Clipboard, Globe } from 'lucide-react'

/**
 * Action button configuration for chat input
 */

export interface ActionConfig {
  id: string
  label: string
  icon: React.ReactNode
  onClick: () => void
}

export const CHAT_ACTIONS: ActionConfig[] = [
  {
    id: 'integrations',
    label: 'Integrations',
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
    onClick: () => {
      console.log('Integrations clicked')
      // TODO: Open integrations panel
    }
  },
  {
    id: 'upload',
    label: 'Upload Files',
    icon: (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
        <FileUp size={18} />
        <span style={{ fontSize: '1.125rem' }}>📷</span>
      </div>
    ),
    onClick: () => {
      const input = document.createElement('input')
      input.type = 'file'
      input.multiple = true
      input.onchange = (e: any) => {
        const files = Array.from(e.target?.files || [])
        console.log('Files selected:', files)
        // TODO: Handle file upload
      }
      input.click()
    }
  },
  {
    id: 'paste',
    label: 'Paste Content',
    icon: <Clipboard size={18} />,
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
    id: 'url',
    label: 'Add URL',
    icon: <Globe size={18} />,
    onClick: () => {
      const url = prompt('Enter URL:')
      if (url) {
        console.log('URL added:', url)
        // TODO: Handle URL input
      }
    }
  }
]


