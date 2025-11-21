import type { Meta, StoryObj } from '@storybook/react'
import { FileUp, Clipboard, Globe, Settings, Zap, Image } from 'lucide-react'
import { ActionBar } from './ActionBar'
import type { ActionConfig } from './ActionBar'

const meta: Meta<typeof ActionBar> = {
  title: 'Chat/ActionBar',
  component: ActionBar,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    onActionClick: { action: 'action-clicked' },
  },
}

export default meta
type Story = StoryObj<typeof ActionBar>

const defaultActions: ActionConfig[] = [
  {
    id: 'upload',
    label: 'Upload Files',
    icon: <FileUp size={18} />,
  },
  {
    id: 'paste',
    label: 'Paste Content',
    icon: <Clipboard size={18} />,
  },
  {
    id: 'url',
    label: 'Add URL',
    icon: <Globe size={18} />,
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings size={18} />,
  },
]

export const Default: Story = {
  args: {
    actions: defaultActions,
  },
}

export const TwoActions: Story = {
  args: {
    actions: defaultActions.slice(0, 2),
  },
}

export const ManyActions: Story = {
  args: {
    actions: [
      ...defaultActions,
      {
        id: 'image',
        label: 'Add Image',
        icon: <Image size={18} />,
      },
      {
        id: 'enhance',
        label: 'Enhance',
        icon: <Zap size={18} />,
      },
    ],
  },
}

export const WithDisabled: Story = {
  args: {
    actions: [
      ...defaultActions.slice(0, 2),
      {
        id: 'disabled-action',
        label: 'Disabled Action',
        icon: <Settings size={18} />,
        disabled: true,
      },
      defaultActions[2],
    ],
  },
}

export const CustomIcons: Story = {
  args: {
    actions: [
      {
        id: 'action1',
        label: 'Action 1',
        icon: <div style={{ 
          width: '20px', 
          height: '20px', 
          borderRadius: '50%', 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
        }} />,
      },
      {
        id: 'action2',
        label: 'Action 2',
        icon: <span style={{ fontSize: '1.25rem' }}>🚀</span>,
      },
      {
        id: 'action3',
        label: 'Action 3',
        icon: <span style={{ fontSize: '1.25rem' }}>✨</span>,
      },
    ],
  },
}

export const LongLabels: Story = {
  args: {
    actions: [
      {
        id: 'long1',
        label: 'Upload Files and Documents',
        icon: <FileUp size={18} />,
      },
      {
        id: 'long2',
        label: 'Paste Content from Clipboard',
        icon: <Clipboard size={18} />,
      },
    ],
  },
}

export const SingleAction: Story = {
  args: {
    actions: [defaultActions[0]],
  },
}

export const WithClickHandlers: Story = {
  args: {
    actions: defaultActions.map(action => ({
      ...action,
      onClick: () => alert(`${action.label} clicked!`),
    })),
  },
}


