import type { Preview } from '@storybook/react'
import React from 'react'
import { withResponsiveTesting } from './ResponsiveDecorator'
// TODO: Uncomment after running: npm install
// import { initialize, mswLoader } from 'msw-storybook-addon'
// initialize()

const preview: Preview = {
  // TODO: Uncomment after running: npm install
  // loaders: [mswLoader],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    viewport: {
      viewports: {
        // Mobile devices
        mobile: {
          name: 'Mobile (375px)',
          styles: { width: '375px', height: '667px' },
          type: 'mobile',
        },
        iphone12: {
          name: 'iPhone 12/13/14 (390px)',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
        iphone14promax: {
          name: 'iPhone 14 Pro Max (428px)',
          styles: { width: '428px', height: '926px' },
          type: 'mobile',
        },
        mobileLandscape: {
          name: 'Mobile Landscape (667px)',
          styles: { width: '667px', height: '375px' },
          type: 'mobile',
        },
        // Tablets
        tablet: {
          name: 'Tablet Portrait (768px)',
          styles: { width: '768px', height: '1024px' },
          type: 'tablet',
        },
        tabletLandscape: {
          name: 'Tablet Landscape (1024px)',
          styles: { width: '1024px', height: '768px' },
          type: 'tablet',
        },
        ipadPro: {
          name: 'iPad Pro (1366px)',
          styles: { width: '1366px', height: '1024px' },
          type: 'tablet',
        },
        // Desktop
        desktop: {
          name: 'Small Desktop (1280px)',
          styles: { width: '1280px', height: '720px' },
          type: 'desktop',
        },
        desktop1440: {
          name: 'Standard Desktop (1440px)',
          styles: { width: '1440px', height: '900px' },
          type: 'desktop',
        },
        desktop1080: {
          name: 'Full HD (1920px)',
          styles: { width: '1920px', height: '1080px' },
          type: 'desktop',
        },
        desktop2k: {
          name: '2K Display (2560px)',
          styles: { width: '2560px', height: '1440px' },
          type: 'desktop',
        },
        desktop4k: {
          name: '4K Display (3840px)',
          styles: { width: '3840px', height: '2160px' },
          type: 'desktop',
        },
      },
    },
  },
  decorators: [
    // Responsive testing info (optional per story)
    withResponsiveTesting,
    // Default padding
    (Story) => (
      <div style={{ padding: '2rem' }}>
        <Story />
      </div>
    ),
  ],
}

export default preview


