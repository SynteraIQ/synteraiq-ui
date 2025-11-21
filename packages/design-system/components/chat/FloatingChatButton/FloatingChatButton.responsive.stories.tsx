import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { FloatingChatButton } from './FloatingChatButton'

const meta: Meta<typeof FloatingChatButton> = {
  title: 'Chat/FloatingChatButton/Responsive Testing',
  component: FloatingChatButton,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof FloatingChatButton>

// Helper component for device info
function DeviceInfo({ viewport }: { viewport: string }) {
  return (
    <div style={{
      position: 'fixed',
      top: '1rem',
      left: '1rem',
      padding: '0.75rem 1rem',
      background: 'rgba(0,0,0,0.8)',
      color: 'white',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontFamily: 'monospace',
      zIndex: 10000,
    }}>
      <div>📱 Testing: <strong>{viewport}</strong></div>
      <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '0.25rem' }}>
        Window: {window.innerWidth}px × {window.innerHeight}px
      </div>
    </div>
  )
}

// Base testing component
function ResponsiveTestBase({ viewport, description }: { viewport: string, description: string }) {
  const [isChatOpen, setIsChatOpen] = useState(false)
  
  return (
    <>
      <DeviceInfo viewport={viewport} />
      
      <div style={{ 
        padding: '1rem', 
        background: '#f5f5f5', 
        minHeight: '100vh',
        paddingTop: '4rem' // Space for device info
      }}>
        <div style={{ 
          background: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px',
          marginBottom: '1rem',
          maxWidth: '600px',
          margin: '0 auto 1rem'
        }}>
          <h1 style={{ fontSize: '1.5rem', marginTop: 0 }}>{viewport}</h1>
          <p style={{ color: '#666', fontSize: '0.875rem' }}>{description}</p>
          
          <div style={{
            padding: '1rem',
            background: '#e3f2fd',
            borderRadius: '8px',
            marginTop: '1rem',
            fontSize: '0.875rem'
          }}>
            <strong>✅ Check:</strong>
            <ul style={{ marginBottom: 0, paddingLeft: '1.5rem' }}>
              <li>Button size is appropriate</li>
              <li>Spacing from edges is correct</li>
              <li>Button is easy to tap/click</li>
              <li>No overlap with content</li>
              <li>Animations are smooth</li>
            </ul>
          </div>
          
          <button 
            onClick={() => setIsChatOpen(!isChatOpen)}
            style={{ 
              marginTop: '1rem', 
              padding: '0.75rem 1.5rem',
              background: isChatOpen ? '#f44336' : '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold'
            }}
          >
            {isChatOpen ? '✕ Close Chat' : '💬 Toggle Chat'}
          </button>
          
          <div style={{
            marginTop: '1rem',
            padding: '0.75rem',
            background: '#f0f0f0',
            borderRadius: '4px',
            fontFamily: 'monospace',
            fontSize: '0.75rem'
          }}>
            Status: <strong>{isChatOpen ? 'Open (button hidden)' : 'Closed (button visible)'}</strong>
          </div>
        </div>
        
        <div style={{ 
          background: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          <h2 style={{ fontSize: '1.25rem', marginTop: 0 }}>Sample Content</h2>
          {Array.from({ length: 15 }).map((_, i) => (
            <p key={i} style={{ margin: '0.5rem 0', color: '#666', fontSize: '0.875rem' }}>
              Content line {i + 1} - Scroll to test button visibility
            </p>
          ))}
        </div>
      </div>
      
      <FloatingChatButton onClick={() => setIsChatOpen(true)} isOpen={isChatOpen} />
    </>
  )
}

// Mobile Stories
export const MobilePortrait375: Story = {
  name: 'Mobile Portrait 375×667',
  render: () => (
    <ResponsiveTestBase 
      viewport="Mobile Portrait (375×667)" 
      description="iPhone SE, iPhone 6/7/8 - Smallest common mobile size"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'mobile',
    },
  },
}

export const MobilePortrait390: Story = {
  name: 'Mobile Portrait 390×844',
  render: () => (
    <ResponsiveTestBase 
      viewport="Mobile Portrait (390×844)" 
      description="iPhone 12/13/14 - Standard modern iPhone"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'iphone12',
    },
  },
}

export const MobilePortrait428: Story = {
  name: 'Mobile Portrait 428×926',
  render: () => (
    <ResponsiveTestBase 
      viewport="Mobile Portrait (428×926)" 
      description="iPhone 14 Pro Max - Largest iPhone"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'iphone14promax',
    },
  },
}

export const MobileLandscape667: Story = {
  name: 'Mobile Landscape 667×375',
  render: () => (
    <ResponsiveTestBase 
      viewport="Mobile Landscape (667×375)" 
      description="iPhone SE horizontal - Test landscape mode"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'mobileLandscape',
    },
  },
}

// Tablet Stories
export const TabletPortrait768: Story = {
  name: 'Tablet Portrait 768×1024',
  render: () => (
    <ResponsiveTestBase 
      viewport="Tablet Portrait (768×1024)" 
      description="iPad Mini/Air - Standard tablet size"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'tablet',
    },
  },
}

export const TabletLandscape1024: Story = {
  name: 'Tablet Landscape 1024×768',
  render: () => (
    <ResponsiveTestBase 
      viewport="Tablet Landscape (1024×768)" 
      description="iPad horizontal - Landscape mode"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'tabletLandscape',
    },
  },
}

export const TabletLarge1366: Story = {
  name: 'Tablet Large 1366×1024',
  render: () => (
    <ResponsiveTestBase 
      viewport="Large Tablet (1366×1024)" 
      description="iPad Pro 12.9 - Largest tablet"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'ipadPro',
    },
  },
}

// Desktop Stories
export const DesktopSmall1280: Story = {
  name: 'Desktop Small 1280×720',
  render: () => (
    <ResponsiveTestBase 
      viewport="Small Desktop (1280×720)" 
      description="Small laptop, 720p display"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'desktop',
    },
  },
}

export const DesktopStandard1440: Story = {
  name: 'Desktop Standard 1440×900',
  render: () => (
    <ResponsiveTestBase 
      viewport="Standard Desktop (1440×900)" 
      description="MacBook Pro, standard laptop"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'desktop1440',
    },
  },
}

export const DesktopFullHD1920: Story = {
  name: 'Desktop Full HD 1920×1080',
  render: () => (
    <ResponsiveTestBase 
      viewport="Full HD Desktop (1920×1080)" 
      description="1080p monitor, most common desktop"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'desktop1080',
    },
  },
}

export const Desktop2K: Story = {
  name: 'Desktop 2K 2560×1440',
  render: () => (
    <ResponsiveTestBase 
      viewport="2K Desktop (2560×1440)" 
      description="2K/QHD monitor"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'desktop2k',
    },
  },
}

export const Desktop4K: Story = {
  name: 'Desktop 4K 3840×2160',
  render: () => (
    <ResponsiveTestBase 
      viewport="4K Desktop (3840×2160)" 
      description="4K/UHD monitor - Highest resolution"
    />
  ),
  parameters: {
    viewport: {
      defaultViewport: 'desktop4k',
    },
  },
}

// Interactive Comparison
export const InteractiveComparison: Story = {
  name: 'Interactive Comparison',
  render: () => {
    const [isChatOpen, setIsChatOpen] = useState(false)
    const [currentSize, setCurrentSize] = useState('auto')
    
    const sizes = [
      { label: 'Mobile (375px)', width: 375 },
      { label: 'Tablet (768px)', width: 768 },
      { label: 'Desktop (1440px)', width: 1440 },
      { label: 'Large (1920px)', width: 1920 },
    ]
    
    return (
      <div style={{ padding: '2rem', background: '#f5f5f5', minHeight: '100vh' }}>
        <div style={{ 
          background: 'white', 
          padding: '2rem', 
          borderRadius: '8px',
          marginBottom: '2rem',
          maxWidth: '800px',
          margin: '0 auto 2rem'
        }}>
          <h1>📐 Interactive Size Comparison</h1>
          
          <div style={{ 
            padding: '1.5rem', 
            background: '#e3f2fd', 
            borderRadius: '8px',
            marginTop: '1rem'
          }}>
            <p><strong>How to use:</strong></p>
            <ol style={{ marginBottom: 0, paddingLeft: '1.5rem' }}>
              <li>Use the <strong>viewport dropdown</strong> (📱 icon) in the Storybook toolbar</li>
              <li>Or use <strong>browser DevTools</strong> (F12 → Toggle device toolbar)</li>
              <li>Or <strong>resize your browser window</strong> manually</li>
            </ol>
          </div>
          
          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            background: '#f0f0f0',
            borderRadius: '8px',
            fontFamily: 'monospace',
            fontSize: '0.875rem'
          }}>
            <div><strong>Current Window Size:</strong></div>
            <div style={{ marginTop: '0.5rem' }}>
              Width: <strong>{window.innerWidth}px</strong> × Height: <strong>{window.innerHeight}px</strong>
            </div>
            <div style={{ marginTop: '0.5rem', color: '#666' }}>
              Breakpoint: <strong>
                {window.innerWidth < 768 ? 'Mobile (< 768px)' : 'Desktop (≥ 768px)'}
              </strong>
            </div>
          </div>
          
          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            background: '#e8f5e9',
            borderRadius: '8px'
          }}>
            <div><strong>Button Behavior:</strong></div>
            <ul style={{ marginBottom: 0, paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
              <li><strong>Mobile:</strong> 48px button, 16px spacing, subtle hover</li>
              <li><strong>Desktop:</strong> 56px button, 24px spacing, prominent hover</li>
            </ul>
          </div>
          
          <button 
            onClick={() => setIsChatOpen(!isChatOpen)}
            style={{ 
              marginTop: '1.5rem', 
              padding: '0.75rem 1.5rem',
              background: isChatOpen ? '#f44336' : '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold',
              width: '100%'
            }}
          >
            {isChatOpen ? '✕ Close Chat' : '💬 Toggle Chat State'}
          </button>
        </div>
        
        <div style={{ 
          background: 'white', 
          padding: '2rem', 
          borderRadius: '8px',
          maxWidth: '800px',
          margin: '0 auto'
        }}>
          <h2>Sample Content for Scrolling</h2>
          {Array.from({ length: 20 }).map((_, i) => (
            <p key={i} style={{ margin: '0.75rem 0', color: '#666' }}>
              Line {i + 1}: Scroll to verify the floating button stays fixed in position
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
        story: 'Interactive story to test the button across different screen sizes. Use Storybook viewport controls or resize your browser to see how the button adapts.',
      },
    },
  },
}

// Browser-specific testing guide
export const BrowserTestingGuide: Story = {
  name: 'Browser Testing Guide',
  render: () => (
    <div style={{ padding: '2rem', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ 
        background: 'white', 
        padding: '2rem', 
        borderRadius: '8px',
        maxWidth: '900px',
        margin: '0 auto'
      }}>
        <h1>🌐 Browser Testing Guide</h1>
        
        <div style={{ marginTop: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem' }}>✅ Supported Browsers</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
            {[
              { name: 'Chrome', version: '90+', status: '✅ Full Support', color: '#4285f4' },
              { name: 'Safari', version: '14+', status: '✅ Full Support', color: '#006CFF' },
              { name: 'Firefox', version: '88+', status: '✅ Full Support', color: '#FF7139' },
              { name: 'Edge', version: '90+', status: '✅ Full Support', color: '#0078d7' },
              { name: 'iOS Safari', version: '14+', status: '✅ Touch Optimized', color: '#006CFF' },
              { name: 'Chrome Mobile', version: '90+', status: '✅ Touch Optimized', color: '#4285f4' },
            ].map(browser => (
              <div key={browser.name} style={{
                padding: '1rem',
                background: '#f9f9f9',
                borderRadius: '8px',
                borderLeft: `4px solid ${browser.color}`
              }}>
                <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>{browser.name}</div>
                <div style={{ fontSize: '0.75rem', color: '#666', marginBottom: '0.5rem' }}>
                  Version: {browser.version}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#4caf50', fontWeight: 'bold' }}>
                  {browser.status}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div style={{ marginTop: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem' }}>🧪 How to Test Each Browser</h2>
          
          <div style={{ marginTop: '1rem' }}>
            <div style={{ padding: '1rem', background: '#e3f2fd', borderRadius: '8px', marginBottom: '1rem' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>🔵 Chrome / Edge</h3>
              <ol style={{ marginBottom: 0, paddingLeft: '1.5rem', fontSize: '0.875rem' }}>
                <li>Press <code>F12</code> to open DevTools</li>
                <li>Click <code>Toggle device toolbar</code> (Ctrl+Shift+M)</li>
                <li>Select device from dropdown</li>
                <li>Test hover, click, and scroll</li>
              </ol>
            </div>
            
            <div style={{ padding: '1rem', background: '#e3f2fd', borderRadius: '8px', marginBottom: '1rem' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>🍎 Safari (Mac)</h3>
              <ol style={{ marginBottom: 0, paddingLeft: '1.5rem', fontSize: '0.875rem' }}>
                <li>Enable Developer menu: Preferences → Advanced → Show Develop menu</li>
                <li>Develop → Enter Responsive Design Mode (Cmd+Opt+R)</li>
                <li>Select device size</li>
                <li>Test webkit-specific features</li>
              </ol>
            </div>
            
            <div style={{ padding: '1rem', background: '#e3f2fd', borderRadius: '8px', marginBottom: '1rem' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>📱 iOS Safari (Real Device)</h3>
              <ol style={{ marginBottom: 0, paddingLeft: '1.5rem', fontSize: '0.875rem' }}>
                <li>Start Storybook: <code>npm run storybook</code></li>
                <li>Get your computer's local IP</li>
                <li>On iPhone, visit: <code>http://YOUR-IP:6006</code></li>
                <li>Test tap, scroll, double-tap (should not zoom!)</li>
              </ol>
            </div>
            
            <div style={{ padding: '1rem', background: '#e3f2fd', borderRadius: '8px' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>🦊 Firefox</h3>
              <ol style={{ marginBottom: 0, paddingLeft: '1.5rem', fontSize: '0.875rem' }}>
                <li>Press <code>F12</code> to open DevTools</li>
                <li>Click <code>Responsive Design Mode</code> icon</li>
                <li>Select device size</li>
                <li>Test Firefox-specific rendering</li>
              </ol>
            </div>
          </div>
        </div>
        
        <div style={{ marginTop: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem' }}>✅ Browser-Specific Checks</h2>
          
          <div style={{ marginTop: '1rem' }}>
            <div style={{ padding: '1rem', background: '#f0f0f0', borderRadius: '8px', marginBottom: '0.5rem' }}>
              <strong>Chrome/Edge:</strong> Check gradient rendering, animations smooth
            </div>
            <div style={{ padding: '1rem', background: '#f0f0f0', borderRadius: '8px', marginBottom: '0.5rem' }}>
              <strong>Safari:</strong> Check webkit animations, touch events, no zoom on double-tap
            </div>
            <div style={{ padding: '1rem', background: '#f0f0f0', borderRadius: '8px', marginBottom: '0.5rem' }}>
              <strong>Firefox:</strong> Check gradient rendering (different engine), hover states
            </div>
            <div style={{ padding: '1rem', background: '#f0f0f0', borderRadius: '8px' }}>
              <strong>iOS:</strong> Check tap targets (48px min), smooth scrolling, no gestures conflict
            </div>
          </div>
        </div>
      </div>
      
      <FloatingChatButton onClick={() => alert('Test clicked!')} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Complete guide for testing across different browsers. Includes specific instructions for Chrome, Safari, Firefox, and Edge.',
      },
    },
  },
}

