// lib/tools/calculator.ts
export function calculator(expression: string): string {
  try {
    const trimmed = expression.trim()
    // Block dangerous identifiers
    if (/\b(window|process|global|require|import|fetch|eval|Function)\b/.test(trimmed)) {
      return JSON.stringify({ error: 'Expression is not allowed.' })
    }
    // Allow only safe characters
    if (!/^[\d\s+\-*/().%^,a-zA-Z.]+$/.test(trimmed)) {
      return JSON.stringify({ error: 'Expression contains disallowed characters.' })
    }
    // eslint-disable-next-line no-new-func
    const result = new Function(`"use strict"; const Math = globalThis.Math; return (${trimmed})`)()
    if (typeof result !== 'number' || !isFinite(result)) {
      return JSON.stringify({ error: 'Result is not a finite number.', expression: trimmed })
    }
    return JSON.stringify({ expression: trimmed, result })
  } catch (err) {
    return JSON.stringify({ error: `Calculation error: ${String(err)}` })
  }
}
