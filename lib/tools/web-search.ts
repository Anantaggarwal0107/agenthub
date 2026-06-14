// lib/tools/web-search.ts
export async function webSearch(query: string): Promise<string> {
  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AgentHub/1.0)',
        Accept: 'text/html',
      },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return JSON.stringify({ error: `HTTP ${res.status}` })
    const html = await res.text()
    const snippetPattern = /<a class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g
    const titlePattern = /<a class="result__a"[^>]*>([\s\S]*?)<\/a>/g
    const snippets: string[] = []
    const titles: string[] = []
    let m: RegExpExecArray | null
    while ((m = snippetPattern.exec(html)) !== null && snippets.length < 5) {
      snippets.push(m[1].replace(/<[^>]+>/g, '').trim())
    }
    while ((m = titlePattern.exec(html)) !== null && titles.length < 5) {
      titles.push(m[1].replace(/<[^>]+>/g, '').trim())
    }
    if (snippets.length === 0) return JSON.stringify({ message: 'No results found.', query })
    const results = titles.map((title, i) => ({ title, snippet: snippets[i] ?? '' }))
    return JSON.stringify({ query, results })
  } catch (err) {
    return JSON.stringify({ error: String(err) })
  }
}
