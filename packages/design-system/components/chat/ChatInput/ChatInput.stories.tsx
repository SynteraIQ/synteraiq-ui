import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Upload, Link as LinkIcon, FileText, Settings } from 'lucide-react'
import { ChatInput } from './ChatInput'
import type { AnyMention } from '../MentionSystem/mention.types'
import type { ModelOption } from './ChatInput'

const meta: Meta<typeof ChatInput> = {
  title: 'Chat/ChatInput',
  component: ChatInput,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof ChatInput>

// Sample data
const sampleModels: ModelOption[] = [
  { id: 'auto', label: 'Auto Select', description: 'Automatically choose the best model' },
  { id: 'gpt4', label: 'GPT-4', description: 'Most capable model' },
  { id: 'gpt3.5', label: 'GPT-3.5 Turbo', description: 'Fast and efficient' },
  { id: 'claude', label: 'Claude 2', description: 'Excellent for complex tasks' },
]

const sampleMentions: AnyMention[] = [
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
    label: 'API Documentation',
    description: 'Complete API reference',
    content: '',
    source: 'knowledge-base'
  }
]

const sampleActions = [
  { id: 'integrations', label: 'Integrations', icon: <Settings size={18} /> },
  { id: 'upload', label: 'Upload Files', icon: <Upload size={18} /> },
  { id: 'paste', label: 'Paste Content', icon: <FileText size={18} /> },
  { id: 'url', label: 'Add URL', icon: <LinkIcon size={18} /> },
]

// Interactive wrapper for stories
function ChatInputWrapper(props: Partial<React.ComponentProps<typeof ChatInput>>) {
  const [value, setValue] = useState(props.value || '')
  const [mentions, setMentions] = useState<AnyMention[]>(props.mentions || [])
  const [selectedModel, setSelectedModel] = useState<ModelOption>(sampleModels[0])
  const [improveEnabled, setImproveEnabled] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  
  const handleSubmit = () => {
    console.log('Submit:', { value, mentions, model: selectedModel, improve: improveEnabled })
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      setValue('')
    }, 2000)
  }
  
  const handleStop = () => {
    console.log('Stop')
    setIsLoading(false)
  }
  
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <ChatInput
        value={value}
        onChange={setValue}
        onSubmit={handleSubmit}
        onStop={handleStop}
        mentions={mentions}
        onMentionRemove={(id) => setMentions(mentions.filter(m => m.id !== id))}
        selectedModel={selectedModel}
        models={sampleModels}
        onModelChange={setSelectedModel}
        improveEnabled={improveEnabled}
        onImproveToggle={setImproveEnabled}
        isLoading={isLoading}
        {...props}
      />
    </div>
  )
}

export const Default: Story = {
  render: () => <ChatInputWrapper />,
}

export const WithPlaceholder: Story = {
  render: () => (
    <ChatInputWrapper placeholder="Ask me anything..." />
  ),
}

export const WithMentions: Story = {
  render: () => (
    <ChatInputWrapper mentions={sampleMentions} />
  ),
}

export const WithActions: Story = {
  render: () => (
    <ChatInputWrapper 
      actions={sampleActions}
      onAttachmentClick={() => console.log('Attachment clicked')}
    />
  ),
}

export const WithInitialValue: Story = {
  render: () => (
    <ChatInputWrapper value="How do I implement authentication?" />
  ),
}

export const Loading: Story = {
  render: () => {
    const [value, setValue] = useState('Tell me about your features')
    const [isLoading, setIsLoading] = useState(true)
    
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <ChatInput
          value={value}
          onChange={setValue}
          onSubmit={() => {}}
          onStop={() => setIsLoading(false)}
          models={sampleModels}
          selectedModel={sampleModels[0]}
          onModelChange={() => {}}
          isLoading={isLoading}
        />
      </div>
    )
  },
}

export const Disabled: Story = {
  render: () => (
    <ChatInputWrapper 
      value="This input is disabled"
      disabled={true}
    />
  ),
}

export const WithImproveToggle: Story = {
  render: () => {
    const [improveEnabled, setImproveEnabled] = useState(true)
    
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <ChatInput
          value="Help me write a better email"
          onChange={() => {}}
          onSubmit={() => console.log('Submit')}
          models={sampleModels}
          selectedModel={sampleModels[0]}
          onModelChange={() => {}}
          improveEnabled={improveEnabled}
          onImproveToggle={setImproveEnabled}
        />
      </div>
    )
  },
}

export const FullFeatured: Story = {
  render: () => (
    <ChatInputWrapper
      mentions={sampleMentions}
      actions={sampleActions}
      onAttachmentClick={() => console.log('Attachment clicked')}
    />
  ),
}

export const LongText: Story = {
  render: () => (
    <ChatInputWrapper 
      value="This is a very long message that will cause the textarea to expand. It demonstrates how the auto-expand feature works when you have a lot of text. The textarea will grow up to its maximum height and then start scrolling. This is great for longer messages and conversations."
    />
  ),
}

export const CustomHeight: Story = {
  render: () => (
    <ChatInputWrapper 
      minHeight={100}
      maxHeight={300}
      placeholder="This textarea has custom min/max heights"
    />
  ),
}

