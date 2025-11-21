import type { Meta, StoryObj } from '@storybook/react'
import { MentionDropdown } from './MentionDropdown'
import type { AnyMention } from './mention.types'

const meta: Meta<typeof MentionDropdown> = {
  title: 'Chat/MentionSystem/MentionDropdown',
  component: MentionDropdown,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    onSelect: { action: 'selected' },
    onClose: { action: 'closed' },
  },
}

export default meta
type Story = StoryObj<typeof MentionDropdown>

const mockResults: AnyMention[] = [
  {
    id: 'file-1',
    type: 'file',
    label: 'ChatInput.tsx',
    description: 'Main chat input component',
    path: '/components/chat/ChatInput.tsx',
    extension: 'tsx'
  },
  {
    id: 'doc-1',
    type: 'document',
    label: 'Q4 2024 Report',
    description: 'Financial report for Q4 2024',
    doc_id: 'doc-123',
    title: 'Q4 2024 Report',
    topics: ['finance', 'quarterly'],
    tags: ['important']
  },
  {
    id: 'model-1',
    type: 'model',
    label: 'GPT-4o',
    description: 'Most capable OpenAI model',
    model_id: 'openai-gpt-4o',
    provider: 'openai'
  },
  {
    id: 'agent-1',
    type: 'agent',
    label: 'Budget Analyst',
    description: 'Specialized in budget analysis',
    agent_type: 'budget'
  },
  {
    id: 'file-2',
    type: 'file',
    label: 'types.ts',
    description: 'Type definitions',
    path: '/types/mention.types.ts',
    extension: 'ts'
  }
]

export const Default: Story = {
  args: {
    results: mockResults,
    selectedIndex: 0,
    query: 'chat',
    loading: false,
  },
}

export const Loading: Story = {
  args: {
    results: [],
    selectedIndex: 0,
    query: 'searching',
    loading: true,
  },
}

export const Empty: Story = {
  args: {
    results: [],
    selectedIndex: 0,
    query: 'nonexistent',
    loading: false,
  },
}

export const NoQuery: Story = {
  args: {
    results: [],
    selectedIndex: 0,
    query: '',
    loading: false,
  },
}

export const SecondItemSelected: Story = {
  args: {
    results: mockResults,
    selectedIndex: 1,
    query: 'report',
    loading: false,
  },
}

export const SingleResult: Story = {
  args: {
    results: [mockResults[0]],
    selectedIndex: 0,
    query: 'chatinput',
    loading: false,
  },
}

export const LongList: Story = {
  args: {
    results: [
      ...mockResults,
      ...mockResults.map((item, i) => ({ ...item, id: `${item.id}-copy-${i}`, label: `${item.label} (copy ${i})` })),
      ...mockResults.map((item, i) => ({ ...item, id: `${item.id}-copy2-${i}`, label: `${item.label} (copy2 ${i})` })),
    ],
    selectedIndex: 5,
    query: 'many',
    loading: false,
  },
}

export const MixedTypes: Story = {
  args: {
    results: mockResults.slice(0, 4), // One of each type
    selectedIndex: 2,
    query: 'mixed',
    loading: false,
  },
}


