import React from 'react'

/**
 * Responsive Testing Decorator
 * 
 * Adds responsive testing info to any story
 * Shows current viewport size and instructions
 */
export function withResponsiveTesting(Story: any, context: any) {
  const [windowSize, setWindowSize] = React.useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  })

  React.useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const breakpoint = windowSize.width < 768 ? 'Mobile' : 'Desktop'
  const breakpointColor = windowSize.width < 768 ? '#4caf50' : '#2196f3'

  // Only show for stories tagged with 'responsive-testing'
  const showInfo = context.tags?.includes('responsive-testing')

  return (
    <div style={{ position: 'relative' }}>
      {showInfo && (
        <div style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          padding: '0.75rem 1rem',
          background: 'rgba(0,0,0,0.85)',
          color: 'white',
          borderRadius: '8px',
          fontSize: '0.75rem',
          fontFamily: 'monospace',
          zIndex: 99999,
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        }}>
          <div style={{ marginBottom: '0.5rem' }}>
            <strong>📐 Viewport Testing</strong>
          </div>
          <div style={{ opacity: 0.9 }}>
            Size: <strong>{windowSize.width}px × {windowSize.height}px</strong>
          </div>
          <div style={{ opacity: 0.9, marginTop: '0.25rem' }}>
            Breakpoint: <strong style={{ color: breakpointColor }}>{breakpoint}</strong> (&lt; 768px)
          </div>
          <div style={{ 
            marginTop: '0.5rem', 
            paddingTop: '0.5rem', 
            borderTop: '1px solid rgba(255,255,255,0.2)',
            fontSize: '0.7rem',
            opacity: 0.7
          }}>
            Use 📱 icon in toolbar to change
          </div>
        </div>
      )}
      <Story />
    </div>
  )
}

