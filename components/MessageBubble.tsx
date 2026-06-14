import { ToolResultCard } from './ToolResultCard'

interface ToolResult {
  name: string
  result: string
}

interface MessageBubbleProps {
  role: 'user' | 'assistant'
  content: string
  toolResults?: ToolResult[]
}

export function MessageBubble({ role, content, toolResults }: MessageBubbleProps) {
  const isUser = role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[80%] ${isUser ? 'order-last' : ''}`}>
        {!isUser && toolResults && toolResults.length > 0 && (
          <div className="mb-2 space-y-1">
            {toolResults.map((tr, i) => (
              <ToolResultCard key={i} name={tr.name} result={tr.result} />
            ))}
          </div>
        )}

        <div
          className={`rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap break-words ${
            isUser
              ? 'bg-slate-900 text-white rounded-br-sm'
              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm'
          }`}
        >
          {content || <span className="text-slate-400 italic">...</span>}
        </div>
      </div>
    </div>
  )
}
