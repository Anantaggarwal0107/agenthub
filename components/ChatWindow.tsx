'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Send, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MessageBubble } from './MessageBubble'
import { HandoffCard } from './HandoffCard'
import type { UIMessage, SSEEvent } from '@/lib/types'

interface ChatWindowProps {
  agentId: string
  agentName: string
}

function newId() {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function ChatWindow({ agentId, agentName }: ChatWindowProps) {
  const router = useRouter()
  const [messages, setMessages] = useState<UIMessage[]>([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [handoffInfo, setHandoffInfo] = useState<{ agentId: string; agentName: string } | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const handoffTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
      if (handoffTimerRef.current) clearTimeout(handoffTimerRef.current)
    }
  }, [])

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const sendMessage = useCallback(async () => {
    const content = input.trim()
    if (!content || streaming) return

    const userMsg: UIMessage = { id: newId(), role: 'user', content }
    const assistantMsg: UIMessage = { id: newId(), role: 'assistant', content: '', toolResults: [] }

    setMessages((prev) => [...prev, userMsg, assistantMsg])
    setInput('')
    setStreaming(true)
    setHandoffInfo(null)

    const controller = new AbortController()
    abortRef.current = controller

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId,
          messages: [...messages.map((m) => ({ role: m.role, content: m.content })), { role: 'user', content }],
        }),
        signal: controller.signal,
      })

      if (!res.ok || !res.body) {
        res.body?.cancel()
        const err = await res.json().catch(() => ({ error: 'Unknown error' }))
        setMessages((prev) => {
          const updated = [...prev]
          const last = updated[updated.length - 1]
          if (last.role === 'assistant') {
            updated[updated.length - 1] = { ...last, content: `Error: ${(err as { error: string }).error}` }
          }
          return updated
        })
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let done = false

      while (!done) {
        const { done: streamDone, value } = await reader.read()
        if (streamDone) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          if (done) break
          if (!line.startsWith('data: ')) continue
          const raw = line.slice(6).trim()
          if (!raw) continue

          let event: SSEEvent
          try {
            event = JSON.parse(raw) as SSEEvent
          } catch {
            continue
          }

          if (event.type === 'text_chunk') {
            setMessages((prev) => {
              const updated = [...prev]
              const last = updated[updated.length - 1]
              if (last.role === 'assistant') {
                updated[updated.length - 1] = { ...last, content: last.content + event.content }
              }
              return updated
            })
          } else if (event.type === 'tool_call') {
            setMessages((prev) => {
              const updated = [...prev]
              const last = updated[updated.length - 1]
              if (last.role === 'assistant') {
                updated[updated.length - 1] = {
                  ...last,
                  toolResults: [...(last.toolResults ?? []), { name: event.name, result: event.result }],
                }
              }
              return updated
            })
          } else if (event.type === 'handoff') {
            setHandoffInfo({ agentId: event.targetAgentId, agentName: event.targetAgentName })
            handoffTimerRef.current = setTimeout(() => {
              router.push(`/agents/${event.targetAgentId}`)
            }, 2000)
            done = true
            break
          } else if (event.type === 'done') {
            done = true
            break
          } else if (event.type === 'error') {
            setMessages((prev) => {
              const updated = [...prev]
              const last = updated[updated.length - 1]
              if (last.role === 'assistant') {
                updated[updated.length - 1] = { ...last, content: `Error: ${event.message}` }
              }
              return updated
            })
            done = true
            break
          }
        }
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return
      setMessages((prev) => {
        const updated = [...prev]
        const last = updated[updated.length - 1]
        if (last.role === 'assistant') {
          updated[updated.length - 1] = { ...last, content: 'Connection error. Please try again.' }
        }
        return updated
      })
    } finally {
      setStreaming(false)
    }
  }, [agentId, input, messages, streaming, router])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }, [sendMessage])

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <p className="text-lg font-medium">Chat with {agentName}</p>
            <p className="text-sm mt-1">Send a message to get started.</p>
          </div>
        )}
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            role={msg.role}
            content={msg.content}
            toolResults={msg.toolResults}
          />
        ))}
        {handoffInfo && <HandoffCard targetAgentName={handoffInfo.agentName} />}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-slate-200 bg-white px-4 py-3 flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={streaming}
          className="flex-1"
        />
        <Button
          onClick={sendMessage}
          disabled={streaming || !input.trim()}
          size="icon"
          aria-label="Send message"
        >
          {streaming ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  )
}
