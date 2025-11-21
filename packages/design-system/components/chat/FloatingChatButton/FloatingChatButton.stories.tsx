import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { FloatingChatButton } from './FloatingChatButton'
import { Bot, MessageCircle } from 'lucide-react'

const meta: Meta<typeof FloatingChatButton> = {
  title: 'Chat/FloatingChatButton',
  component: FloatingChatButton,
  parameters: {
    layout: 'fullscreen',
    viewport: {
      viewports: {
        mobile: { name: 'Mobile', styles: { width: '375px', height: '667px' } },
        tablet: { name: 'Tablet', styles: { width: '768px', height: '1024px' } },
        desktop: { name: 'Desktop', styles: { width: '1440px', height: '900px' } },
      },
    },
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof FloatingChatButton>

export const Default: Story = {
  render: () => {
    const [isChatOpen, setIsChatOpen] = useState(false)
    
    return (
      <div style={{ padding: '2rem', minHeight: '600px', background: '#f5f5f5' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', background: 'white', padding: '2rem', borderRadius: '8px' }}>
          <h1>🎯 Simple Floating Chat Button</h1>
          <p><strong>Works everywhere - no complexity!</strong></p>
          
          <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#e8f5e9', borderRadius: '8px' }}>
            <h3>Usage:</h3>
            <pre style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '4px', overflow: 'auto' }}>
{`<FloatingChatButton 
  onClick={() => openChat()}
  isOpen={isChatOpen}
/>`}
            </pre>
            
            <button 
              onClick={() => setIsChatOpen(!isChatOpen)}
              style={{ 
                marginTop: '1rem', 
                padding: '0.5rem 1rem',
                background: '#4caf50',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              {isChatOpen ? 'Close Chat' : 'Toggle Chat'}
            </button>
            <p style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
              Chat: <strong>{isChatOpen ? 'Open (button hidden)' : 'Closed (button visible)'}</strong>
            </p>
          </div>
          
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ marginTop: '1rem', padding: '1rem', background: '#f9f9f9', borderRadius: '4px' }}>
              <h3>Content Block {i + 1}</h3>
              <p>Look at the bottom-right corner!</p>
            </div>
          ))}
        </div>
        
        <FloatingChatButton onClick={() => setIsChatOpen(true)} isOpen={isChatOpen} />
      </div>
    )
  },
}

export const WithPagination: Story = {
  render: () => {
    const [isChatOpen, setIsChatOpen] = useState(false)
    const [page, setPage] = useState(1)
    
    return (
      <div style={{ padding: '2rem', background: '#f5f5f5', minHeight: '600px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', background: 'white', padding: '2rem', borderRadius: '8px' }}>
          <h1>With Pagination - Same Button!</h1>
          <p>The floating button works on pagination pages too. No special handling needed!</p>
          
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
            <thead>
              <tr style={{ background: '#f0f0f0' }}>
                <th style={{ padding: '0.5rem', border: '1px solid #ddd', textAlign: 'left' }}>ID</th>
                <th style={{ padding: '0.5rem', border: '1px solid #ddd', textAlign: 'left' }}>Name</th>
                <th style={{ padding: '0.5rem', border: '1px solid #ddd', textAlign: 'left' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 10 }).map((_, i) => (
                <tr key={i}>
                  <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>{i + 1}</td>
                  <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>Item {i + 1}</td>
                  <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>Active</td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem',
            background: '#f0f0f0',
            borderRadius: '8px',
            marginTop: '2rem',
          }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}
              >
                Previous
              </button>
              <span>Page {page} of 10</span>
              <button 
                onClick={() => setPage(p => Math.min(10, p + 1))}
                style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}
              >
                Next
              </button>
            </div>
          </div>
          
          <div style={{ 
            marginTop: '2rem', 
            padding: '1.5rem', 
            background: '#e3f2fd', 
            borderRadius: '8px' 
          }}>
            <p><strong>Simple!</strong> The floating button doesn't conflict with pagination.</p>
            <p>It's always in the bottom-right corner, on ANY page.</p>
          </div>
        </div>
        
        <FloatingChatButton onClick={() => setIsChatOpen(true)} isOpen={isChatOpen} />
      </div>
    )
  },
}

export const CustomIcon: Story = {
  render: () => {
    const [isChatOpen, setIsChatOpen] = useState(false)
    
    return (
      <div style={{ padding: '2rem', background: '#f5f5f5', minHeight: '400px', display: 'flex', gap: '2rem' }}>
        <div style={{ flex: 1, background: 'white', padding: '2rem', borderRadius: '8px' }}>
          <h2>MessageCircle Icon</h2>
          <FloatingChatButton 
            onClick={() => setIsChatOpen(true)}
            isOpen={isChatOpen}
            icon={<MessageCircle className="w-6 h-6" />}
          />
        </div>
        
        <div style={{ flex: 1, background: 'white', padding: '2rem', borderRadius: '8px' }}>
          <h2>Bot Icon</h2>
          <FloatingChatButton 
            onClick={() => setIsChatOpen(true)}
            isOpen={isChatOpen}
            icon={<Bot className="w-6 h-6" />}
          />
        </div>
      </div>
    )
  },
}

export const CustomColors: Story = {
  render: () => {
    const [isChatOpen, setIsChatOpen] = useState(false)
    
    return (
      <div style={{ padding: '2rem', background: '#f5f5f5', minHeight: '400px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
        <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', textAlign: 'center' }}>
          <h4>Purple (Default)</h4>
          <FloatingChatButton onClick={() => setIsChatOpen(true)} isOpen={isChatOpen} />
        </div>
        
        <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', textAlign: 'center' }}>
          <h4>Blue</h4>
          <FloatingChatButton 
            onClick={() => setIsChatOpen(true)}
            isOpen={isChatOpen}
            className="!from-blue-500 !to-blue-600"
          />
        </div>
        
        <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', textAlign: 'center' }}>
          <h4>Green</h4>
          <FloatingChatButton 
            onClick={() => setIsChatOpen(true)}
            isOpen={isChatOpen}
            className="!from-green-500 !to-green-600"
          />
        </div>
      </div>
    )
  },
}

export const InteractiveDemo: Story = {
  render: () => {
    const [isChatOpen, setIsChatOpen] = useState(false)
    
    return (
      <div style={{ padding: '2rem', background: '#f5f5f5', minHeight: '600px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', background: 'white', padding: '2rem', borderRadius: '8px' }}>
          <h1>Interactive Demo</h1>
          
          <div style={{ marginTop: '1.5rem' }}>
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              style={{
                padding: '0.75rem 1.5rem',
                background: isChatOpen ? '#f44336' : '#4caf50',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              {isChatOpen ? '✕ Close Chat' : '💬 Open Chat'}
            </button>
          </div>
          
          <div style={{ 
            marginTop: '1.5rem', 
            padding: '1rem', 
            background: '#f0f0f0', 
            borderRadius: '8px',
            fontFamily: 'monospace',
            fontSize: '0.875rem',
          }}>
            <p><strong>State:</strong></p>
            <p>• Chat Open: <strong style={{ color: isChatOpen ? '#f44336' : '#4caf50' }}>{isChatOpen ? 'YES' : 'NO'}</strong></p>
            <p>• Button Visible: <strong style={{ color: !isChatOpen ? '#4caf50' : '#f44336' }}>{!isChatOpen ? 'YES ✓' : 'NO ✗'}</strong></p>
          </div>
          
          {isChatOpen && (
            <div style={{
              position: 'fixed',
              right: '24px',
              bottom: '96px',
              width: '400px',
              background: 'white',
              borderRadius: '16px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
              padding: '1.5rem',
              zIndex: 10000,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>💬 AI Chat</h3>
                <button 
                  onClick={() => setIsChatOpen(false)} 
                  style={{ 
                    cursor: 'pointer', 
                    fontSize: '1.5rem',
                    background: 'none',
                    border: 'none',
                    padding: '0.25rem 0.5rem',
                  }}
                >
                  ×
                </button>
              </div>
              <p style={{ color: '#666' }}>Chat interface would appear here...</p>
            </div>
          )}
        </div>
        
        <FloatingChatButton onClick={() => setIsChatOpen(true)} isOpen={isChatOpen} />
      </div>
    )
  },
}

export const ResponsiveTesting: Story = {
  render: () => {
    const [isChatOpen, setIsChatOpen] = useState(false)
    
    return (
      <div style={{ padding: '1rem', background: '#f5f5f5', minHeight: '100vh' }}>
        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '1rem' }}>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>📱 Responsive Testing</h1>
          
          <div style={{ 
            padding: '1rem', 
            background: '#e3f2fd', 
            borderRadius: '8px',
            marginBottom: '1rem'
          }}>
            <h3 style={{ marginTop: 0, fontSize: '1rem' }}>🎯 How to Test:</h3>
            <ol style={{ fontSize: '0.875rem', lineHeight: '1.6', paddingLeft: '1.5rem' }}>
              <li><strong>In Storybook Toolbar:</strong> Click the viewport icon (📱) at the top</li>
              <li><strong>Select Viewport:</strong>
                <ul>
                  <li>Mobile (375px) - iPhone SE size</li>
                  <li>Tablet (768px) - iPad size</li>
                  <li>Desktop (1440px) - Standard desktop</li>
                </ul>
              </li>
              <li><strong>Or use Chrome DevTools:</strong> Press F12 → Toggle device toolbar (Ctrl+Shift+M)</li>
            </ol>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            background: '#f0f0f0', 
            borderRadius: '8px',
            fontFamily: 'monospace',
            fontSize: '0.75rem',
            marginBottom: '1rem'
          }}>
            <p><strong>Responsive Behavior:</strong></p>
            <p>• Mobile (&lt; 768px): 48px button, 16px spacing, smaller icon</p>
            <p>• Desktop (≥ 768px): 56px button, 24px spacing, standard icon</p>
            <p>• All sizes: Touch-friendly, no iOS zoom on double tap</p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            background: '#e8f5e9', 
            borderRadius: '8px'
          }}>
            <h3 style={{ marginTop: 0, fontSize: '1rem' }}>✅ What to Check:</h3>
            <ul style={{ fontSize: '0.875rem', lineHeight: '1.6', paddingLeft: '1.5rem', marginBottom: 0 }}>
              <li>Button doesn't overlap content</li>
              <li>Button is easy to tap (min 44px iOS, 48px Android)</li>
              <li>Button doesn't cover important UI</li>
              <li>Hover effects work on desktop, touch works on mobile</li>
              <li>Button scales smoothly between breakpoints</li>
            </ul>
          </div>
          
          <button 
            onClick={() => setIsChatOpen(!isChatOpen)}
            style={{ 
              marginTop: '1rem', 
              padding: '0.5rem 1rem',
              background: '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {isChatOpen ? 'Close Chat' : 'Test Open State'}
          </button>
        </div>
        
        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px' }}>
          <h2 style={{ fontSize: '1.25rem' }}>Sample Content</h2>
          {Array.from({ length: 10 }).map((_, i) => (
            <p key={i} style={{ margin: '0.5rem 0', color: '#666' }}>
              Content line {i + 1} - Scroll to see how the button stays fixed
            </p>
          ))}
        </div>
        
        <FloatingChatButton onClick={() => setIsChatOpen(true)} isOpen={isChatOpen} />
      </div>
    )
  },
  parameters: {
    docs: {
      description: {
        story: '**Test across different screen sizes!** Use Storybook viewport controls or browser DevTools to test mobile, tablet, and desktop. Button automatically adjusts size and spacing.',
      },
    },
  },
}
