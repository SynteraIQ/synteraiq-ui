import type { Meta, StoryObj } from '@storybook/react'
import { MentionChip } from './MentionChip'
import type { AnyMention } from './mention.types'

const meta: Meta<typeof MentionChip> = {
  title: 'Chat/MentionSystem/MentionChip',
  component: MentionChip,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    onRemove: { action: 'removed' },
  },
}

export default meta
type Story = StoryObj<typeof MentionChip>

const fileMention: AnyMention = {
  id: 'file-1',
  type: 'file',
  label: 'ChatInput.tsx',
  description: 'Main chat input component',
  path: '/components/chat/ChatInput.tsx',
  extension: 'tsx'
}

const documentMention: AnyMention = {
  id: 'doc-1',
  type: 'document',
  label: 'Q4 2024 Report',
  description: 'Financial report for Q4 2024',
  doc_id: 'doc-123',
  title: 'Q4 2024 Report',
  topics: ['finance', 'quarterly'],
  tags: ['important']
}

const modelMention: AnyMention = {
  id: 'model-1',
  type: 'model',
  label: 'GPT-4o',
  description: 'Most capable OpenAI model',
  model_id: 'openai-gpt-4o',
  provider: 'openai'
}

const agentMention: AnyMention = {
  id: 'agent-1',
  type: 'agent',
  label: 'Budget Analyst',
  description: 'Specialized in budget analysis',
  agent_type: 'budget'
}

export const FileChip: Story = {
  args: {
    mention: fileMention,
  },
}

export const DocumentChip: Story = {
  args: {
    mention: documentMention,
  },
}

export const ModelChip: Story = {
  args: {
    mention: modelMention,
  },
}

export const AgentChip: Story = {
  args: {
    mention: agentMention,
  },
}

export const AllTypes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      <MentionChip mention={fileMention} onRemove={() => {}} />
      <MentionChip mention={documentMention} onRemove={() => {}} />
      <MentionChip mention={modelMention} onRemove={() => {}} />
      <MentionChip mention={agentMention} onRemove={() => {}} />
    </div>
  ),
}

export const LongLabel: Story = {
  args: {
    mention: {
      ...fileMention,
      label: 'VeryLongFileNameThatShouldBeTruncatedWhenDisplayed.tsx',
    },
  },
}


