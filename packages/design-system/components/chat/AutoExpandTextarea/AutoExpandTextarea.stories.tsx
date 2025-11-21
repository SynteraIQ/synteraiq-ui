import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { AutoExpandTextarea } from './AutoExpandTextarea'

const meta: Meta<typeof AutoExpandTextarea> = {
  title: 'Chat/AutoExpandTextarea',
  component: AutoExpandTextarea,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    onChange: { action: 'changed' },
    onKeyDown: { action: 'key-pressed' },
  },
}

export default meta
type Story = StoryObj<typeof AutoExpandTextarea>

// Wrapper for controlled component
function InteractiveWrapper(props: Partial<React.ComponentProps<typeof AutoExpandTextarea>>) {
  const [value, setValue] = useState(props.value || '')
  
  return (
    <div style={{ width: '500px', border: '1px solid #e5e7eb', padding: '1rem', borderRadius: '8px' }}>
      <AutoExpandTextarea
        value={value}
        onChange={setValue}
        {...props}
      />
    </div>
  )
}

export const Default: Story = {
  render: () => <InteractiveWrapper placeholder="Type something..." />,
}

export const WithInitialValue: Story = {
  render: () => <InteractiveWrapper value="This is some initial text" />,
}

export const LongText: Story = {
  render: () => (
    <InteractiveWrapper
      value="This is a longer piece of text that should cause the textarea to expand automatically. Keep typing and watch it grow! Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
    />
  ),
}

export const WithMinMaxHeight: Story = {
  render: () => (
    <InteractiveWrapper
      minHeight={60}
      maxHeight={150}
      placeholder="Min 60px, Max 150px - Type a lot to see scroll"
    />
  ),
}

export const Disabled: Story = {
  render: () => (
    <InteractiveWrapper
      value="This textarea is disabled"
      disabled
    />
  ),
}

export const CustomPlaceholder: Story = {
  render: () => (
    <InteractiveWrapper
      placeholder="Ask me anything... Type @ to mention"
    />
  ),
}

export const VeryLongText: Story = {
  render: () => (
    <InteractiveWrapper
      value={`This is a very long text that will exceed the maximum height.

Line 1: Lorem ipsum dolor sit amet, consectetur adipiscing elit.
Line 2: Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
Line 3: Ut enim ad minim veniam, quis nostrud exercitation ullamco.
Line 4: Laboris nisi ut aliquip ex ea commodo consequat.
Line 5: Duis aute irure dolor in reprehenderit in voluptate velit.
Line 6: Esse cillum dolore eu fugiat nulla pariatur.
Line 7: Excepteur sint occaecat cupidatat non proident.
Line 8: Sunt in culpa qui officia deserunt mollit anim id est laborum.

You should see a scrollbar now!`}
      maxHeight={200}
    />
  ),
}

export const Multiline: Story = {
  render: () => (
    <InteractiveWrapper
      value={`Line 1
Line 2
Line 3`}
    />
  ),
}


