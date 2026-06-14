import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Bot } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { ChatWindow } from '@/components/ChatWindow'
import { StarButton } from '@/components/StarButton'

interface AgentPageProps {
  params: Promise<{ id: string }>
}

async function getAgent(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/agents/${id}`, { cache: 'no-store' })
  if (!res.ok) return null
  return res.json()
}

export default async function AgentDetailPage({ params }: AgentPageProps) {
  const { id } = await params
  const agent = await getAgent(id)

  if (!agent) notFound()

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 shrink-0">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center gap-3">
          <Link href="/" aria-label="Back to home" className="text-slate-500 hover:text-slate-900 shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Bot className="h-5 w-5 text-slate-600 shrink-0" />
            <div className="min-w-0">
              <h1 className="font-semibold text-slate-900 truncate">{agent.name}</h1>
              <p className="text-xs text-slate-500 truncate">{agent.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="outline" className="text-xs">
              {agent.category}
            </Badge>
            {agent.tools?.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {agent.tools.length} tool{agent.tools.length !== 1 ? 's' : ''}
              </Badge>
            )}
            <StarButton
              agentId={agent.id}
              initialStarred={agent.is_starred ?? false}
              initialCount={agent.star_count ?? 0}
            />
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-0 sm:px-4 overflow-hidden">
        <div className="flex-1 overflow-hidden bg-white sm:rounded-lg sm:border sm:border-slate-200 sm:my-4 flex flex-col">
          <ChatWindow agentId={agent.id} agentName={agent.name} />
        </div>
      </div>
    </div>
  )
}
