// lib/types.ts

export interface Agent {
  id: string
  user_id: string
  name: string
  description: string
  category: string
  system_prompt: string
  model: string
  tools: string[]
  delegate_to: string | null
  is_public: boolean
  created_at: string
  // joined fields
  star_count?: number
  is_starred?: boolean
  delegate_agent?: Pick<Agent, 'id' | 'name'> | null
}

export interface Conversation {
  id: string
  agent_id: string
  user_id: string
  created_at: string
}

export interface ToolCall {
  id: string
  type: 'function'
  function: {
    name: string
    arguments: string
  }
}

export interface Message {
  id: string
  conversation_id: string
  role: 'user' | 'assistant' | 'tool'
  content: string
  tool_calls?: ToolCall[]
  created_at: string
}

// Chat UI types (not persisted, used in ChatWindow state)
export interface UIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  toolResults?: Array<{ name: string; result: string }>
  isHandoff?: boolean
  handoffAgentId?: string
  handoffAgentName?: string
}

export type AgentCategory = 'All' | 'General' | 'Assistant' | 'Research' | 'Coding' | 'Creative'

export type GroqModel = 'llama-3.1-8b-instant' | 'mixtral-8x7b-32768'

export type ToolName = 'web_search' | 'get_weather' | 'calculator' | 'handoff_to_agent'

// SSE event shapes from /api/chat
export type SSEEvent =
  | { type: 'tool_call'; name: string; result: string }
  | { type: 'text_chunk'; content: string }
  | { type: 'handoff'; targetAgentId: string; targetAgentName: string }
  | { type: 'done' }
  | { type: 'error'; message: string }
