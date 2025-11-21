'use client'

import { Select } from '@geist-ui/core'

interface AgentSelectorProps {
  selectedAgent: string
  onAgentChange: (agent: string) => void
}

export function AgentSelector({ selectedAgent, onAgentChange }: AgentSelectorProps) {
  // These should match your backend agent types
  const agents = [
    { value: 'general', label: '🤖 General Assistant' },
    { value: 'budget', label: '💰 Budget Analyst' },
    { value: 'approval', label: '✅ Approval Expert' },
    { value: 'workflow', label: '⚡ Workflow Helper' },
    { value: 'data', label: '📊 Data Analyst' }
  ]

  return (
    <Select
      value={selectedAgent}
      onChange={(val) => onAgentChange(val as string)}
      placeholder="Select agent"
      scale={0.85}
    >
      {agents.map((agent) => (
        <Select.Option key={agent.value} value={agent.value}>
          {agent.label}
        </Select.Option>
      ))}
    </Select>
  )
}

