import { NextRequest } from 'next/server'

export const runtime = 'edge'

export async function GET(req: NextRequest) {
  try {
    // Call your Python backend to get available models
    const backendUrl = process.env.API_URL || 'http://localhost:8000'
    const response = await fetch(`${backendUrl}/chat/models`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer demo-token`, // Demo token for playground
      },
    })

    if (!response.ok) {
      // Fallback: return demo models if backend is not available
      return new Response(
        JSON.stringify({
          models: [
            { id: 'auto', name: 'Auto Select', provider: 'auto', description: 'Automatically select the best model' },
            { id: 'openai-gpt-4o', name: 'GPT-4o', provider: 'openai', description: 'Most capable model' },
            { id: 'openai-gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai', description: 'Fast and efficient' },
            { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'claude', description: 'Balanced performance' },
            { id: 'claude-3-5-haiku', name: 'Claude 3.5 Haiku', provider: 'claude', description: 'Fast and affordable' },
            { id: 'bedrock-claude', name: 'Bedrock Claude', provider: 'bedrock', description: 'AWS Bedrock Claude' },
          ]
        }),
        {
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    const data = await response.json()
    return new Response(
      JSON.stringify(data),
      {
        headers: { 'Content-Type': 'application/json' }
      }
    )
  } catch (error) {
    console.error('API route error:', error)
    // Return demo models on error
    return new Response(
      JSON.stringify({
        models: [
          { id: 'auto', name: 'Auto Select', provider: 'auto', description: 'Automatically select the best model' },
          { id: 'openai-gpt-4o', name: 'GPT-4o', provider: 'openai', description: 'Most capable model' },
          { id: 'openai-gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai', description: 'Fast and efficient' },
          { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'claude', description: 'Balanced performance' },
          { id: 'claude-3-5-haiku', name: 'Claude 3.5 Haiku', provider: 'claude', description: 'Fast and affordable' },
          { id: 'bedrock-claude', name: 'Bedrock Claude', provider: 'bedrock', description: 'AWS Bedrock Claude' },
        ]
      }),
      {
        headers: { 'Content-Type': 'application/json' }
      }
    )
  }
}

