import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { StarButton } from './StarButton'
import type { Agent } from '@/lib/types'

const CATEGORY_COLORS: Record<string, string> = {
  General: 'bg-slate-100 text-slate-700',
  Assistant: 'bg-blue-100 text-blue-700',
  Research: 'bg-purple-100 text-purple-700',
  Coding: 'bg-green-100 text-green-700',
  Creative: 'bg-orange-100 text-orange-700',
}

interface AgentCardProps {
  agent: Agent
}

export function AgentCard({ agent }: AgentCardProps) {
  const categoryClass = CATEGORY_COLORS[agent.category] ?? CATEGORY_COLORS.General

  return (
    <Card className="flex flex-col h-full hover:shadow-md transition-shadow duration-200 border-slate-200">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-900 text-lg leading-tight line-clamp-1">
            {agent.name}
          </h3>
          <span className={`text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap ${categoryClass}`}>
            {agent.category}
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex-1 py-2">
        <p className="text-sm text-slate-600 line-clamp-3">{agent.description}</p>
        {agent.tools && agent.tools.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {agent.tools.map((tool) => (
              <Badge key={tool} variant="outline" className="text-xs py-0">
                {tool.replace(/_/g, ' ')}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-2 flex items-center justify-between border-t border-slate-100">
        <StarButton
          agentId={agent.id}
          initialStarred={agent.is_starred ?? false}
          initialCount={agent.star_count ?? 0}
        />
        <Link href={`/agents/${agent.id}`}>
          <Button size="sm" className="flex items-center gap-1.5">
            <MessageCircle className="h-3.5 w-3.5" />
            Chat
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
