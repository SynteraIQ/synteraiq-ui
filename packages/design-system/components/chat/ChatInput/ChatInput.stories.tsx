import type { Meta, StoryObj } from '@storybook/react'
import { useState, useRef, useCallback } from 'react'
import { Upload, Link as LinkIcon, FileText, Settings } from 'lucide-react'
import { ChatInput } from './ChatInput'
import { useMentions } from '../MentionSystem/useMentions'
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

// Interactive wrapper for stories (without model selector by default)
function ChatInputWrapper(props: Partial<React.ComponentProps<typeof ChatInput>>) {
  const [value, setValue] = useState(props.value || '')
  const [mentions, setMentions] = useState<AnyMention[]>(props.mentions || [])
  const [isLoading, setIsLoading] = useState(false)
  
  const handleSubmit = () => {
    console.log('Submit:', { value, mentions })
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
        isLoading={isLoading}
        {...props}
      />
    </div>
  )
}

// Wrapper WITH model selector for specific stories
function ChatInputWithModelWrapper(props: Partial<React.ComponentProps<typeof ChatInput>>) {
  const [value, setValue] = useState(props.value || '')
  const [mentions, setMentions] = useState<AnyMention[]>(props.mentions || [])
  const [selectedModel, setSelectedModel] = useState<ModelOption>(sampleModels[0])
  const [isLoading, setIsLoading] = useState(false)
  
  const handleSubmit = () => {
    console.log('Submit:', { value, mentions, model: selectedModel })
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

export const WithMentionsLive: Story = {
  render: () => {
    const [value, setValue] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    
    // Mock search function - MEMOIZED to prevent infinite loops
    const mockSearch = useCallback(async (query: string) => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300))
      
      const allItems: AnyMention[] = [
        {
          id: 'file-1',
          type: 'file',
          label: 'ChatInput.tsx',
          description: 'Main chat input component',
          path: '/components/chat/ChatInput.tsx',
          extension: 'tsx'
        },
        {
          id: 'file-2',
          type: 'file',
          label: 'MentionChip.tsx',
          description: 'Mention chip component',
          path: '/components/chat/MentionChip.tsx',
          extension: 'tsx'
        },
        {
          id: 'doc-1',
          type: 'document',
          label: 'API Documentation',
          description: 'Complete API reference',
          doc_id: 'doc-1',
          title: 'API Documentation'
        },
        {
          id: 'doc-2',
          type: 'document',
          label: 'User Guide',
          description: 'Getting started guide',
          doc_id: 'doc-2',
          title: 'User Guide'
        },
        {
          id: 'model-1',
          type: 'model',
          label: 'GPT-4',
          description: 'Most capable model',
          model_id: 'gpt-4',
          provider: 'OpenAI'
        },
        {
          id: 'agent-1',
          type: 'agent',
          label: 'Code Assistant',
          description: 'Helps with coding tasks',
          agent_type: 'code'
        }
      ]
      
      // Filter by query
      const lowerQuery = query.toLowerCase()
      const filtered = allItems.filter(item => 
        item.label.toLowerCase().includes(lowerQuery) ||
        item.description?.toLowerCase().includes(lowerQuery)
      )
      
      return {
        items: filtered,
        total: filtered.length,
        query
      }
    }, [])
    
    const {
      mentions,
      removeMention,
      showAutocomplete,
      autocompleteResults,
      selectedIndex,
      handleInputChange,
      selectAutocompleteItem,
      closeAutocomplete,
      autocompleteLoading,
      autocompleteQuery,
    } = useMentions({
      onSearch: mockSearch
    })
    
    const handleSubmit = () => {
      console.log('Submit:', { value, mentions })
      setIsLoading(true)
      setTimeout(() => {
        setIsLoading(false)
        setValue('')
      }, 2000)
    }
    
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ marginBottom: '1rem', padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
            💡 <strong>Try it:</strong> Type <code>@</code> to trigger mentions autocomplete
          </p>
        </div>
        <ChatInput
          value={value}
          onChange={(val, cursorPos) => {
            setValue(val)
            // Ensure we always have a valid cursor position
            const position = cursorPos !== undefined ? cursorPos : val.length
            handleInputChange(val, position)
          }}
          onSubmit={handleSubmit}
          onStop={() => setIsLoading(false)}
          mentions={mentions}
          onMentionRemove={removeMention}
          showMentionAutocomplete={showAutocomplete}
          mentionAutocompleteResults={autocompleteResults}
          selectedMentionIndex={selectedIndex}
          onMentionSelect={selectAutocompleteItem}
          onMentionAutocompleteClose={closeAutocomplete}
          mentionAutocompleteLoading={autocompleteLoading}
          mentionAutocompleteQuery={autocompleteQuery}
          isLoading={isLoading}
        />
      </div>
    )
  },
}

export const WithModelSelector: Story = {
  render: () => <ChatInputWithModelWrapper />,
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

export const WithModelAndMentions: Story = {
  render: () => <ChatInputWithModelWrapper mentions={sampleMentions} />,
}

export const FullFeatured: Story = {
  render: () => (
    <ChatInputWithModelWrapper
      mentions={sampleMentions}
      actions={sampleActions}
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

