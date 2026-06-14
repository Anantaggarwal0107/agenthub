// app/api/chat/route.ts
import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { groq } from '@/lib/groq'
import {
  ALL_TOOL_DEFINITIONS,
  buildHandoffToolDefinition,
  dispatch,
} from '@/lib/tools'
import type { Agent } from '@/lib/types'

export const runtime = 'nodejs'
export const maxDuration = 60

interface ChatRequestBody {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
  agentId: string
  conversationId?: string
}

function sendSSE(controller: ReadableStreamDefaultController, data: object) {
  const encoder = new TextEncoder()
  controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const body: ChatRequestBody = await request.json()
  const { messages, agentId } = body

  const { data: agent, error: agentError } = await supabase
    .from('agents')
    .select('*, delegate_agent:delegate_to(id, name)')
    .eq('id', agentId)
    .single<Agent & { delegate_agent: { id: string; name: string } | null }>()

  if (agentError || !agent) {
    return new Response(JSON.stringify({ error: 'Agent not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const enabledTools: any[] = ALL_TOOL_DEFINITIONS.filter((t) =>
    agent.tools.includes(t.function.name)
  )
  if (agent.delegate_to && agent.delegate_agent) {
    enabledTools.push(buildHandoffToolDefinition(agent.delegate_agent.name))
  }

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const groqMessages: { role: 'system' | 'user' | 'assistant' | 'tool'; content: string; tool_call_id?: string }[] = [
          { role: 'system', content: agent.system_prompt },
          ...messages,
        ]

        const firstResponse = await groq.chat.completions.create({
          model: agent.model,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          messages: groqMessages as any,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          tools: enabledTools.length > 0 ? (enabledTools as any) : undefined,
          tool_choice: enabledTools.length > 0 ? 'auto' : undefined,
          stream: false,
        })

        const firstChoice = firstResponse.choices[0]

        if (!firstChoice.message.tool_calls || firstChoice.message.tool_calls.length === 0) {
          const content = firstChoice.message.content ?? ''
          for (let i = 0; i < content.length; i += 20) {
            sendSSE(controller, { type: 'text_chunk', content: content.slice(i, i + 20) })
          }
          sendSSE(controller, { type: 'done' })
          controller.close()
          return
        }

        const toolCallMessages: { role: 'system' | 'user' | 'assistant' | 'tool'; content: string; tool_call_id?: string; tool_calls?: unknown }[] = [
          ...groqMessages,
          { role: 'assistant', content: firstChoice.message.content ?? '', tool_calls: firstChoice.message.tool_calls },
        ]

        let didHandoff = false

        for (const toolCall of firstChoice.message.tool_calls) {
          const toolName = toolCall.function.name
          const toolArgs = JSON.parse(toolCall.function.arguments || '{}')

          const result = await dispatch({
            name: toolName,
            args: toolArgs,
            targetAgentId: agent.delegate_to ?? undefined,
          })

          const parsed = JSON.parse(result) as Record<string, unknown>
          if (parsed.handoff === true && parsed.targetAgentId) {
            sendSSE(controller, {
              type: 'handoff',
              targetAgentId: parsed.targetAgentId,
              targetAgentName: agent.delegate_agent?.name ?? 'another agent',
            })
            didHandoff = true
            break
          }

          sendSSE(controller, { type: 'tool_call', name: toolName, result })

          toolCallMessages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: result,
          })
        }

        if (didHandoff) {
          sendSSE(controller, { type: 'done' })
          controller.close()
          return
        }

        const secondResponse = await groq.chat.completions.create({
          model: agent.model,
          messages: toolCallMessages as Parameters<typeof groq.chat.completions.create>[0]['messages'],
          stream: true,
        })

        for await (const chunk of secondResponse) {
          const delta = chunk.choices[0]?.delta?.content
          if (delta) {
            sendSSE(controller, { type: 'text_chunk', content: delta })
          }
        }

        sendSSE(controller, { type: 'done' })
        controller.close()
      } catch (err) {
        sendSSE(controller, { type: 'error', message: String(err) })
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
