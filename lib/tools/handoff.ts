// lib/tools/handoff.ts
export function handoffToAgent(targetAgentId: string): string {
  return JSON.stringify({ handoff: true, targetAgentId })
}
