'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { AgentCategory, GroqModel, ToolName } from '@/lib/types'

const CATEGORIES: AgentCategory[] = ['General', 'Assistant', 'Research', 'Coding', 'Creative']
const MODELS: { value: GroqModel; label: string }[] = [
  { value: 'llama-3.1-8b-instant', label: 'LLaMA 3.1 8B (fast)' },
  { value: 'mixtral-8x7b-32768', label: 'Mixtral 8x7B (powerful, long context)' },
]
const AVAILABLE_TOOLS: { value: ToolName; label: string; description: string }[] = [
  { value: 'web_search', label: 'Web Search', description: 'Search DuckDuckGo for current info' },
  { value: 'get_weather', label: 'Weather', description: 'Get current weather via Open-Meteo' },
  { value: 'calculator', label: 'Calculator', description: 'Evaluate math expressions' },
]

export interface AgentFormData {
  name: string
  description: string
  category: AgentCategory
  system_prompt: string
  model: GroqModel
  tools: ToolName[]
  is_public: boolean
}

interface AgentFormProps {
  initialData?: Partial<AgentFormData>
  onSubmit: (data: AgentFormData) => Promise<void>
  submitLabel?: string
  loading?: boolean
  error?: string | null
}

export function AgentForm({
  initialData,
  onSubmit,
  submitLabel = 'Create Agent',
  loading = false,
  error = null,
}: AgentFormProps) {
  const [name, setName] = useState(initialData?.name ?? '')
  const [description, setDescription] = useState(initialData?.description ?? '')
  const [category, setCategory] = useState<AgentCategory>(initialData?.category ?? 'General')
  const [systemPrompt, setSystemPrompt] = useState(initialData?.system_prompt ?? '')
  const [model, setModel] = useState<GroqModel>(initialData?.model ?? 'llama-3.1-8b-instant')
  const [tools, setTools] = useState<ToolName[]>(initialData?.tools ?? [])
  const [isPublic, setIsPublic] = useState(initialData?.is_public ?? true)

  function toggleTool(tool: ToolName) {
    setTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await onSubmit({ name, description, category, system_prompt: systemPrompt, model, tools, is_public: isPublic })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Agent Name *</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Research Assistant"
          required
          maxLength={80}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description *</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Briefly describe what this agent does and when to use it."
          required
          rows={3}
          maxLength={500}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as AgentCategory)}>
            <SelectTrigger id="category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="model">Model</Label>
          <Select value={model} onValueChange={(v) => setModel(v as GroqModel)}>
            <SelectTrigger id="model">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MODELS.map((m) => (
                <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="system_prompt">System Prompt *</Label>
        <Textarea
          id="system_prompt"
          value={systemPrompt}
          onChange={(e) => setSystemPrompt(e.target.value)}
          placeholder="You are a helpful assistant specialized in..."
          required
          rows={6}
          className="font-mono text-sm"
        />
        <p className="text-xs text-slate-500">
          This is the instruction given to the AI at the start of every conversation.
        </p>
      </div>

      <div className="space-y-3">
        <Label>Enabled Tools</Label>
        <div className="space-y-2">
          {AVAILABLE_TOOLS.map((tool) => (
            <label
              key={tool.value}
              className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors"
            >
              <input
                type="checkbox"
                checked={tools.includes(tool.value)}
                onChange={() => toggleTool(tool.value)}
                className="mt-0.5"
              />
              <div>
                <div className="text-sm font-medium text-slate-900">{tool.label}</div>
                <div className="text-xs text-slate-500">{tool.description}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200">
        <div>
          <div className="text-sm font-medium text-slate-900">Public</div>
          <div className="text-xs text-slate-500">Listed in the marketplace for others to discover and use</div>
        </div>
        <Switch
          id="is_public"
          aria-label="Make agent public"
          checked={isPublic}
          onCheckedChange={setIsPublic}
        />
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Saving...' : submitLabel}
      </Button>
    </form>
  )
}
