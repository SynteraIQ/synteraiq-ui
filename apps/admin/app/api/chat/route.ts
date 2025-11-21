import { NextRequest } from 'next/server'

export const runtime = 'edge'

export async function POST(req: NextRequest) {
  try {
    const { messages, agent_type = 'general', model = 'auto' } = await req.json()
    
    // Get the last user message
    const lastMessage = messages[messages.length - 1]
    if (!lastMessage || lastMessage.role !== 'user') {
      return new Response('Invalid message format', { status: 400 })
    }

    // Call your Python backend
    const backendUrl = process.env.API_URL || 'http://localhost:8000'
    const response = await fetch(`${backendUrl}/chat/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer demo-token`, // Demo token for playground
      },
      body: JSON.stringify({
        message: lastMessage.content,
        agent_type: agent_type,
        model: model, // Pass model/provider (openai, claude, bedrock, auto)
        session_id: null,
        context: {}
      })
    })

    if (!response.ok) {
      // Demo mode: return demo response
      const demoResponses: Record<string, string> = {
        general: "I'm the AI Playground demo! Your backend isn't running yet, but you can see how the UI works. Start your backend with `task dev` to get real AI responses!",
        budget: "Demo mode: In production, I would analyze your budget data and provide insights. Connect the backend to see real budget analysis!",
        approval: "Demo mode: I can help with approval workflows once the backend is connected. For now, explore the beautiful UI!",
        workflow: "Demo mode: I can execute workflows, trigger automations, and more - once you start the backend server!",
        data: "Demo mode: I would normally analyze your data and provide insights. Start the backend to see real data analysis!"
      }
      
      const demoResponse = demoResponses[agent_type] || demoResponses.general
      
      // Return in Vercel AI SDK format
      return new Response(
        JSON.stringify({
          id: Date.now().toString(),
          object: 'chat.completion',
          created: Math.floor(Date.now() / 1000),
          model: 'demo',
          choices: [{
            index: 0,
            message: {
              role: 'assistant',
              content: demoResponse
            },
            finish_reason: 'stop'
          }]
        }),
        {
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    const data = await response.json()
    const aiResponse = data.response?.message || data.response?.text || 'No response'

    // Return in Vercel AI SDK format
    return new Response(
      JSON.stringify({
        id: Date.now().toString(),
        object: 'chat.completion',
        created: Math.floor(Date.now() / 1000),
        model: 'synteraiq',
        choices: [{
          index: 0,
          message: {
            role: 'assistant',
            content: aiResponse
          },
          finish_reason: 'stop'
        }]
      }),
      {
        headers: { 'Content-Type': 'application/json' }
      }
    )
  } catch (error) {
    console.error('API route error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to process message' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

