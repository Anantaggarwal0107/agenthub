// lib/tools/index.ts
import { webSearch } from './web-search'
import { getWeather } from './weather'
import { calculator } from './calculator'
import { handoffToAgent } from './handoff'

export const ALL_TOOL_DEFINITIONS = [
  {
    type: 'function' as const,
    function: {
      name: 'web_search',
      description: 'Search the web for current information on any topic.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'The search query.' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_weather',
      description: 'Get current weather for a city or location.',
      parameters: {
        type: 'object',
        properties: {
          location: { type: 'string', description: 'City name or location.' },
        },
        required: ['location'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'calculator',
      description: 'Evaluate a mathematical expression. Supports +, -, *, /, **, Math.sqrt, Math.pow, etc.',
      parameters: {
        type: 'object',
        properties: {
          expression: { type: 'string', description: 'The math expression to evaluate.' },
        },
        required: ['expression'],
      },
    },
  },
]

export function buildHandoffToolDefinition(targetAgentName: string) {
  return {
    type: 'function' as const,
    function: {
      name: 'handoff_to_agent',
      description: `Hand off the conversation to a specialized agent: ${targetAgentName}. Use when the user's request is better suited to that agent.`,
      parameters: {
        type: 'object',
        properties: {
          reason: { type: 'string', description: 'Brief reason for handing off.' },
        },
        required: ['reason'],
      },
    },
  }
}

interface DispatchArgs {
  name: string
  args: Record<string, string>
  targetAgentId?: string
}

export async function dispatch({ name, args, targetAgentId }: DispatchArgs): Promise<string> {
  switch (name) {
    case 'web_search':
      return webSearch(args.query)
    case 'get_weather':
      return getWeather(args.location)
    case 'calculator':
      return calculator(args.expression)
    case 'handoff_to_agent':
      if (!targetAgentId) return JSON.stringify({ error: 'No target agent configured.' })
      return handoffToAgent(targetAgentId)
    default:
      return JSON.stringify({ error: `Unknown tool: ${name}` })
  }
}
